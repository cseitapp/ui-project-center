import assert from "node:assert/strict";
import test, { beforeEach } from "node:test";
import { createJiti } from "jiti";
import * as h3 from "h3";

Object.assign(globalThis, h3);
const runtime = {
  authCookieName: "community-session",
  sessionPassword: "test-only-new-secret-0123456789abcdef0123456789abcdef",
  cookieLife: 86400,
  projectCenterPath: "https://project-center.test.invalid",
  projectCenterApiKey: "test-api-key",
  projectID: "COMMUNITY",
};
globalThis.useRuntimeConfig = () => runtime;
const jiti = createJiti(import.meta.url);
const load = (path) => jiti.import(`../server/${path}`, { default: true });
const { createAuthSessionStore, setAuthSessionStoreForTests } = await jiti.import("../server/utils/authSessionStore.ts");

const router = h3.createRouter()
  .post("/login", await load("api/projectCenter/login.post.ts"))
  .post("/logout", await load("api/projectCenter/logout.post.ts"))
  .get("/session", await load("api/auth/session.get.ts"))
  .post("/upload", await load("api/file/upload.post.ts"))
  .get("/proxy", await load("api/projectCenter/.get.ts"))
  .post("/proxy", await load("api/projectCenter/.post.ts"))
  .put("/proxy", await load("api/projectCenter/.put.ts"))
  .get("/file/download", await load("api/file/download.get.ts"))
  .get("/image/menu", await load("api/image/menu/.get.ts"))
  .get("/image/profile/:name", await load("api/image/profile/[name].get.ts"))
  .get("/image/icon/:name", await load("api/image/icon/[name].get.ts"));
const app = h3.createApp();
app.use(await load("middleware/auth.ts"));
app.use(router);
const send = h3.toWebHandler(app);

let calls;
let upstream;
beforeEach(() => {
  setAuthSessionStoreForTests(createAuthSessionStore());
  calls = [];
  upstream = {};
  globalThis.$fetch = async (url, options) => {
    const path = url.slice(runtime.projectCenterPath.length);
    calls.push({ path, method: options.method, headers: options.headers, body: options.body, params: options.params });
    if (upstream[path]) return upstream[path](options);
    return { ERROR_CODE: "00", ERROR_DESC: "Successful", DATA: [] };
  };
});

// header.payload.signature like a real JWT; the last part tells the tokens apart
const accessToken = (n, role = "ADMIN") =>
  `h.${Buffer.from(JSON.stringify({ roles: { COMMUNITY: role } })).toString("base64url")}.access-${n}`;
const tokens = (n, seconds = 1800, role) => ({
  ACCESS_TOKEN: accessToken(n, role), REFRESH_TOKEN: `refresh-${n}`, EXPIRES_IN: seconds,
});
const ok = (data) => ({ ERROR_CODE: "00", ERROR_DESC: "Successful", DATA: [data] });

function request(path, { method = "GET", body, cookie } = {}) {
  const isForm = body instanceof FormData;
  return send(new Request(`http://localhost${path}`, {
    method,
    headers: {
      ...(cookie ? { cookie } : {}),
      ...(body && !isForm ? { "content-type": "application/json" } : {}),
    },
    body: isForm ? body : body && JSON.stringify(body),
  }));
}

async function login(seconds, role) {
  upstream["/api/auth/login"] = () => ok({
    USER_NAME: "CSE153", ROLE_ID: "7", BR_CODE: "B1", ...tokens(1, seconds, role),
  });
  const response = await request("/login", { method: "POST", body: { userName: "CSE153", password: "pw" } });
  assert.doesNotMatch(await response.text(), /access-1|refresh-1/);
  calls.length = 0;
  return response.headers.getSetCookie()[0].split(";")[0];
}
const cleared = (response) => response.headers.getSetCookie().some((value) =>
  value.startsWith("community-session=") && /Max-Age=0/.test(value));
const list = "/proxy?path=/api/user&body=%7B%7D";

test("without a session nothing reaches CSE Community", async () => {
  const form = new FormData();
  form.append("files", new Blob(["x"]), "a.txt");
  for (const [path, options] of [
    [list, {}],
    ["/proxy", { method: "POST", body: { path: "/api/role/user", body: {} } }],
    ["/proxy", { method: "PUT", body: { path: "/api/login/password/reset", body: {} } }],
    ["/upload", { method: "POST", body: form }],
  ]) {
    assert.equal((await request(path, options)).status, 401);
  }
  assert.equal(calls.length, 0);
});

test("a session sends its access token with the request", async () => {
  const cookie = await login();
  assert.equal((await request(list, { cookie })).status, 200);
  assert.deepEqual(calls.map((c) => [c.path, c.headers.Authorization, c.headers["x-api-key"]]), [
    ["/api/user", `Bearer ${accessToken(1)}`, "test-api-key"],
  ]);
});

test("token endpoints and unusual paths are refused by the proxy", async () => {
  const cookie = await login();
  for (const path of [
    "/api/auth/login", "/API/AUTH/refresh", "/api/Auth/password/change", "/api/x/../auth/login",
    "/api/%61uth/login", "/api//auth/login", "@evil.test/api/user", "/static/x", undefined,
  ]) {
    const response = await request("/proxy", { method: "POST", cookie, body: { path, body: {} } });
    assert.equal(response.status, 400, String(path));
  }
  assert.equal(calls.length, 0);
});

test("parallel requests share one refresh and the new token is kept", async () => {
  const cookie = await login(30); // inside the expiry margin
  upstream["/api/auth/refresh"] = async (options) => {
    assert.deepEqual(options.body, { refresh_token: "refresh-1" });
    await new Promise((resolve) => setTimeout(resolve, 20));
    return ok(tokens(2));
  };
  const responses = await Promise.all([1, 2, 3].map(() => request(list, { cookie })));
  assert.deepEqual(responses.map((r) => r.status), [200, 200, 200]);
  await request(list, { cookie });
  assert.equal(calls.filter((c) => c.path === "/api/auth/refresh").length, 1);
  assert.ok(calls.filter((c) => c.path === "/api/user")
    .every((c) => c.headers.Authorization === `Bearer ${accessToken(2)}`));
});

test("a refused refresh logs the user out", async () => {
  for (const code of ["03", "04", "05"]) {
    const cookie = await login(30);
    upstream["/api/auth/refresh"] = () => ({ ERROR_CODE: code, ERROR_DESC: "Please login", DATA: [] });
    const response = await request("/session", { cookie });
    assert.equal(response.status, 401);
    assert.ok(cleared(response));
  }
});

test("a temporary refresh failure keeps the session", async () => {
  const cookie = await login(30);
  for (const failure of [
    () => { throw new Error("offline"); },
    () => ({ ERROR_CODE: "06", ERROR_DESC: "already used", DATA: [] }),
  ]) {
    upstream["/api/auth/refresh"] = failure;
    const response = await request("/session", { cookie });
    assert.equal(response.status, 503);
    assert.ok(!cleared(response));
  }
  upstream["/api/auth/refresh"] = () => ok(tokens(2));
  assert.equal((await request("/session", { cookie })).status, 200);
});

test("logout succeeds and ends the session when the API is down", async () => {
  const cookie = await login();
  upstream["/api/auth/logout"] = () => { throw new Error("offline"); };
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.equal((await request("/logout", { method: "POST", cookie })).status, 200);
  } finally {
    console.warn = warn;
  }
  assert.equal((await request("/session", { cookie })).status, 401);
});

test("changing your own password uses the JWT endpoint and keeps you logged in", async () => {
  const cookie = await login();
  upstream["/api/auth/password/change"] = () => ok(tokens(2));
  const body = (user_name) => ({
    path: "/api/login/password/change", body: { user_name, password: "old", new_password: "new" },
  });
  const response = await request("/proxy", { method: "PUT", cookie, body: body("cse153") });
  assert.deepEqual(await response.json(), { ERROR_CODE: "00", ERROR_DESC: "Successful", DATA: [] });
  await request(list, { cookie });
  assert.equal(calls.at(-1).headers.Authorization, `Bearer ${accessToken(2)}`);

  await request("/proxy", { method: "PUT", cookie, body: body("OTHER") });
  assert.equal(calls.at(-1).path, "/api/login/password/change");
});

const post = (cookie, path, body) => request("/proxy", { method: "POST", cookie, body: { path, body } });
const put = (cookie, path, body) => request("/proxy", { method: "PUT", cookie, body: { path, body } });
const get = (cookie, path, body = {}) =>
  request(`/proxy?${new URLSearchParams({ path, body: JSON.stringify(body) })}`, { cookie });
const rows = (...data) => () => ({ ERROR_CODE: "00", ERROR_DESC: "Successful", DATA: data });
const sent = (path) => calls.filter((c) => c.path === path);

test("a general user can read but not change roles, projects, menus or files", async () => {
  const cookie = await login(1800, "GENERAL");
  assert.equal((await get(cookie, "/api/project/info")).status, 200);
  calls.length = 0;
  upstream["/api/menu/role"] = rows({ PATH: "/project" });
  for (const [path, body] of [
    ["/api/role/user", { user_name: "CSE153", role_id: "1", action: "INSERT" }],
    ["/api/Role/User", { user_name: "CSE153", role_id: "1", action: "INSERT" }],
    ["/api/role", {}], ["/api/menu", {}], ["/api/menu/role", {}], ["/api/project/info", {}],
    ["/api/project/manager", {}], ["/api/project/group", {}], ["/api/org/management", {}],
    ["/api/login/unlock", {}], ["/api/login/device/reset", {}], ["/api/passcode/reset", {}],
    ["/api/files/remove", { path: "/PR1/GUIDELINE/a.pdf" }],
  ]) {
    assert.equal((await post(cookie, path, body)).status, 403, path);
  }
  assert.equal((await put(cookie, "/api/login/password/reset", { user_name: "X", new_password: "123456" })).status, 403);
  const form = new FormData();
  form.append("files", new Blob(["x"]), "a.txt");
  form.append("path", "/PR1/GUIDELINE");
  assert.equal((await request("/upload", { method: "POST", cookie, body: form })).status, 403);
  assert.deepEqual([...new Set(calls.map((c) => c.path))], ["/api/menu/role"]);
});

test("a role without a readable token role gets no admin rights", async () => {
  const cookie = await login(1800, null);
  assert.equal((await post(cookie, "/api/role", {})).status, 403);
});

test("endpoints the UI does not use are refused, also for ADMIN", async () => {
  const cookie = await login();
  assert.equal((await get(cookie, "/api/login/device")).status, 403);
  assert.equal((await post(cookie, "/api/send/notification", {})).status, 403);
  assert.equal((await post(cookie, "/api/files/remove/folder", { path: "/PR1/GUIDELINE/x" })).status, 403);
  assert.equal(calls.length, 0);
});

// A person of branch B1, with these roles per project
const person = (roles = {}, BR_CODE = "B1") => {
  upstream["/api/user"] = ({ params }) => rows({ USER_NAME: params.user, BR_CODE })();
  upstream["/api/project/info"] = rows({ PRO_ID: "COMMUNITY" }, { PRO_ID: "PAYROLL" });
  upstream["/api/role/user"] = ({ params }) =>
    rows(...(roles[params.project_id] === undefined ? [] : [{ ROLE_CODE: roles[params.project_id] }]))();
};

test("a menu page gives access to its actions, in the user's own branch", async () => {
  const cookie = await login(1800, "IT-ADMIN");
  upstream["/api/menu/role"] = (options) => {
    assert.deepEqual({ ...options.params }, { project_id: "COMMUNITY", role_id: "7" });
    return rows({ PATH: "/manage/user" })();
  };
  person();
  assert.equal((await post(cookie, "/api/login/unlock", { user_name: "X", action_by: "FAKE" })).status, 200);
  assert.deepEqual(sent("/api/login/unlock")[0].body, { user_name: "X", action_by: "CSE153" });
  await get(cookie, "/api/user/login", { branch_code: "" });
  assert.equal(sent("/api/user/login")[0].params.branch_code, "B1");
  assert.equal((await get(cookie, "/api/passcode/list")).status, 403);
});

test("only ADMIN resets to a chosen password or resets ADMIN and DEV accounts", async () => {
  const path = "/api/login/password/reset";
  const cookie = await login(1800, "IT-ADMIN");
  upstream["/api/menu/role"] = rows({ PATH: "/manage/user" });
  person({ COMMUNITY: "GENERAL" });
  assert.equal((await put(cookie, path, { user_name: "X", new_password: "123456" })).status, 200);
  assert.equal((await put(cookie, path, { user_name: "X", new_password: "chosen" })).status, 403);
  for (const target of [{ ROLE_CODE: "ADMIN" }, { ROLE_CODE: "DEV" }, {}]) {
    upstream["/api/role/user"] = rows(target);
    assert.equal((await put(cookie, path, { user_name: "X", new_password: "123456" })).status, 403);
  }
  upstream["/api/role/user"] = () => { throw new Error("offline"); };
  assert.equal((await put(cookie, path, { user_name: "X", new_password: "123456" })).status, 503);
  assert.equal(sent(path).length, 1);

  const admin = await login();
  assert.equal((await put(admin, path, { user_name: "X", new_password: "chosen" })).status, 200);
});

test("a menu page only manages ordinary people of the user's own branch", async () => {
  const cookie = await login(1800, "IT-ADMIN");
  upstream["/api/menu/role"] = rows({ PATH: "/manage/user" }, { PATH: "/manage/passcode" });
  const actions = [
    [post, "/api/user/login"], [post, "/api/login/unlock"], [put, "/api/login/password/change"],
    [post, "/api/passcode"], [post, "/api/passcode/change"], [post, "/api/passcode/reset"],
    [post, "/api/passcode/unlock"], [post, "/api/passcode/update"],
  ];
  for (const [send, path] of actions) {
    const status = async (user_name = "X") => (await send(cookie, path, { user_name, action: "UPDATE" })).status;
    person({ COMMUNITY: "GENERAL" });
    assert.equal(await status(), 200, path);
    assert.equal(await status(""), 403, path);
    person({ COMMUNITY: "GENERAL" }, "B9");
    assert.equal(await status(), 403, path);
    person({ COMMUNITY: "ADMIN" });
    assert.equal(await status(), 403, path);
    person({ COMMUNITY: "GENERAL", PAYROLL: "ADMIN" });
    assert.equal(await status(), 403, path);
    upstream["/api/user"] = rows({ USER_NAME: "SOMEONE", BR_CODE: "B1" });
    assert.equal(await status(), 403, path);
    assert.equal(sent(path).length, 1, path);
  }
});

test("DEV manages other projects but not the roles and menus of this one", async () => {
  const cookie = await login(1800, "DEV");
  upstream["/api/role"] = (o) => (o.method === "GET" ? rows({ ROLE_ID: 1 })() : ok({}));
  upstream["/api/menu"] = (o) => (o.method === "GET" ? rows({ MENU_ID: "M1" })() : ok({}));
  upstream["/api/role/detail"] = rows({ ID: 50, ROLE_ID: 1 });
  for (const [path, body, status] of [
    ["/api/role/user", { user_name: "CSE153", role_id: "1", action: "INSERT" }, 403],
    ["/api/role/user", { user_name: "CSE153", role_id: " 01", action: "INSERT" }, 403],
    ["/api/role/user", { id: 50, action: "DELETE" }, 403],
    ["/api/role/user", { id: 51, role_id: "2", action: "UPDATE" }, 200],
    ["/api/role", { project_id: "COMMUNITY", action: "INSERT" }, 403],
    ["/api/role", { role_id: "1", action: "DELETE" }, 403],
    ["/api/role", { project_id: "PR9", action: "INSERT" }, 200],
    ["/api/menu", { menu_id: "M1", action: "DELETE" }, 403],
    ["/api/menu/role", { role_id: "2", menu_id: "M9,M1", action: "INSERT" }, 403],
    ["/api/menu/role", { role_id: "2", menu_id: "M9", action: "INSERT" }, 200],
  ]) {
    assert.equal((await post(cookie, path, body)).status, status, `${path} ${JSON.stringify(body)}`);
  }
});

test("only the UI's document folders can be used", async () => {
  const cookie = await login();
  for (const [path, status] of [
    ["/PR1/GUIDELINE/a.pdf", 200], ["/COMMUNITY/MENU/M1/a.png", 200], ["/PR0001/NOTIFICATION_TYPE/a.png", 200],
    ["/PR0002/LEAVE/CSE891/a.jpg", 403], ["/PROFILE/a.jpg", 403], [undefined, 403],
  ]) {
    assert.equal((await post(cookie, "/api/files/remove", { path })).status, status, String(path));
  }
});

test("a CSE Community failure is not reported as an ended session", async () => {
  const cookie = await login();
  upstream["/api/user"] = () => { throw new Error("offline"); };
  assert.equal((await get(cookie, "/api/user")).status, 502);
  upstream["/api/user"] = () => {
    throw Object.assign(new Error("x"), { cause: Object.assign(new Error("t"), { name: "TimeoutError" }) });
  };
  assert.equal((await get(cookie, "/api/user")).status, 504);
});

test("images need a login", async () => {
  for (const path of ["/image/menu?filePath=/PR0001/MENU/9/a.png", "/image/profile/a.jpg", "/image/icon/pdf.png"]) {
    assert.equal((await request(path)).status, 401, path);
  }
  assert.equal(calls.length, 0);
});

test("images come only from their own folder", async () => {
  const cookie = await login();
  const urls = [];
  const get$fetch = globalThis.$fetch;
  globalThis.$fetch = async (url, options) => {
    if (url !== runtime.projectCenterPath + "/api/files/download") return get$fetch(url, options);
    assert.match(options.headers.Authorization, /^Bearer h\./);
    assert.equal(options.headers["x-api-key"], "test-api-key");
    urls.push(options.params.path);
    return new Blob(["image"], { type: "image/png" });
  };
  for (const path of [
    "/image/menu?filePath=/PR0001/MENU/9/" + encodeURIComponent("a #1+%.png"),
    "/image/profile/a.jpg",
    "/image/icon/pdf.png",
  ]) {
    assert.equal((await request(path, { cookie })).status, 200, path);
  }
  assert.deepEqual(urls, ["/PR0001/MENU/9/a #1+%.png", "/PROFILE/a.jpg", "/COMMUNITY/FILE_ICON/pdf.png"]);

  urls.length = 0;
  for (const path of [
    "/image/menu",
    "/image/menu?filePath=/../private/a.pdf",
    "/image/menu?filePath=/PR0001/MENU/../SYS_DOCUMENT/a.pdf",
    "/image/menu?filePath=/PR0001/MENU/..%5CSYS_DOCUMENT%5Ca.pdf",
    "/image/menu?filePath=/PR0001/SYS_DOCUMENT/a.pdf",
    "/image/profile/..%2FPR0001%2Fa.pdf",
    "/image/profile/..%5Ca.pdf",
    "/image/icon/..%2F..%2FPROFILE%2Fa.jpg",
  ]) {
    assert.equal((await request(path, { cookie })).status, 400, path);
  }
  assert.deepEqual(urls, []);
});

test("only images pass the image routes, and none can run a script", async () => {
  const cookie = await login();
  let file;
  globalThis.$fetch = async () => file;
  for (const path of ["/image/profile/a.html", "/image/icon/a.html", "/image/menu?filePath=/PR0001/MENU/9/a.html"]) {
    for (file of ["<script>1</script>", new Blob(["<script>1</script>"], { type: "text/html" }), { a: 1 }]) {
      const response = await request(path, { cookie });
      assert.equal(response.status, 415, path);
      assert.doesNotMatch(await response.text(), /<script>/);
    }
    file = new Blob(["<svg/>"], { type: "image/svg+xml" });
    const response = await request(path, { cookie });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-security-policy"), /default-src 'none'.*sandbox/);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  }
});

test("the API gets the address and the browser of the user at login", async () => {
  upstream["/api/auth/login"] = () => ({ ERROR_CODE: "IVL", ERROR_DESC: "", DATA: [] });
  await send(new Request("http://localhost/login", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "203.0.113.7, 10.0.0.2",
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36",
    },
    body: JSON.stringify({ userName: "X", password: "pw" }),
  }));
  assert.equal(calls[0].headers["X-Forwarded-For"], "203.0.113.7, 10.0.0.2");
  assert.equal(calls[0].headers["X-Client-User-Agent"], "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36");
});

test("an object in place of a value is refused", async () => {
  const cookie = await login(1800, "DEV");
  const body = { path: "/api/role/user", body: { role_id: { val: 5 }, action: "INSERT" } };
  assert.equal((await request("/proxy", { method: "POST", cookie, body })).status, 403);
  assert.equal(calls.length, 0);
});

test("documents come through the API with the user's token", async () => {
  assert.equal((await request("/file/download?path=/COMMUNITY/GUIDELINE/a.pdf")).status, 401);
  assert.equal(calls.length, 0);

  const cookie = await login();
  let file;
  const asked = [];
  globalThis.$fetch = async (url, options) => {
    asked.push({ url, path: options.params.path, auth: options.headers.Authorization });
    return file;
  };
  const open = (path) => request("/file/download?path=" + encodeURIComponent(path), { cookie });

  file = new Blob(["%PDF"], { type: "application/pdf" });
  let response = await open("/COMMUNITY/GUIDELINE/ຄູ່ມື #1.pdf");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-disposition"), null);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.deepEqual(asked.map(({ url, path }) => ({ url, path })), [
    { url: runtime.projectCenterPath + "/api/files/download", path: "/COMMUNITY/GUIDELINE/ຄູ່ມື #1.pdf" },
  ]);
  assert.match(asked[0].auth, /^Bearer h\./);

  // A page that could run a script is saved, never opened
  file = new Blob(["<script>1</script>"], { type: "text/html" });
  response = await open("/COMMUNITY/GUIDELINE/a.html");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-disposition"), /^attachment; filename\*=UTF-8''a\.html$/);
  assert.match(response.headers.get("content-security-policy"), /sandbox/);

  // The API answers a missing file with JSON
  file = new Blob([JSON.stringify({ ERROR_CODE: "DLF", ERROR_DESC: "File not found", DATA: [] })], { type: "application/json" });
  assert.equal((await open("/COMMUNITY/GUIDELINE/none.pdf")).status, 404);

  asked.length = 0;
  for (const path of ["", "/", "/COMMUNITY/../PROFILE/a.jpg", "/COMMUNITY/a\\..\\b.pdf"]) {
    assert.equal((await open(path)).status, 400, path);
  }
  assert.deepEqual(asked, []);
});

test("a branch manager resets the people the API lists for them in that system", async () => {
  const cookie = await login(1800, "GENERAL");
  upstream["/api/menu/role"] = rows();
  upstream["/api/project/branch/users"] = ({ params }) =>
    params.project_id === "PR3" ? rows({ PRO_ID: "PR3", USER_NAME: "U1", IS_LOCK: 1 }, { PRO_ID: "PR3", USER_NAME: "U2", IS_LOCK: 0 })() : rows()();
  const device = (body) => post(cookie, "/api/login/device/reset", body);

  assert.equal((await device({ project_id: "PR3", user_name: "u1", user: "FAKE" })).status, 200);
  assert.deepEqual(sent("/api/login/device/reset")[0].body, { project_id: "PR3", user_name: "u1", user: "CSE153" });
  const asked = sent("/api/project/branch/users")[0].params;
  assert.deepEqual({ ...asked }, { project_id: "PR3", user_name: "CSE153" });
  assert.equal((await post(cookie, "/api/login/unlock", { project_id: "PR3", user_name: "U1" })).status, 200);
  // Unlock flips the lock, so an open account is refused rather than locked
  assert.equal((await post(cookie, "/api/login/unlock", { project_id: "PR3", user_name: "U2" })).status, 403);
  const reset = (new_password) => put(cookie, "/api/login/password/reset", { project_id: "PR3", user_name: "U1", new_password });
  assert.equal((await reset("123456")).status, 200);
  assert.equal((await reset("chosen")).status, 403);

  calls.length = 0;
  for (const body of [
    { project_id: "PR3", user_name: "OTHER" }, // not listed
    { project_id: "PR4", user_name: "U1" }, // not their system
    { project_id: "PR3", user_name: "CSE153" }, // their own device
    { user_name: "U1" }, // no system
  ]) {
    assert.equal((await device(body)).status, 403, JSON.stringify(body));
  }
  assert.equal(sent("/api/login/device/reset").length, 0);

  // An assistant is listed themselves: their own password, never their own device
  upstream["/api/project/branch/users"] = rows({ PRO_ID: "PR3", USER_NAME: "CSE153", IS_SELF: true });
  const own = (new_password) => put(cookie, "/api/login/password/reset", { project_id: "PR3", user_name: "CSE153", new_password });
  assert.equal((await own("123456")).status, 200);
  assert.equal((await device({ project_id: "PR3", user_name: "CSE153" })).status, 403);

  upstream["/api/project/branch/users"] = () => { throw new Error("offline"); };
  assert.equal((await device({ project_id: "PR3", user_name: "U1" })).status, 503);
});

test("a branch manager manages the passcodes of the types the system uses", async () => {
  const cookie = await login(1800, "GENERAL");
  upstream["/api/menu/role"] = rows();
  const people = (...data) => () => ({
    ERROR_CODE: "00",
    ERROR_DESC: "Successful",
    PRO_ID: "PR3",
    TYPES: [{ TYPE_CODE: "TRANSFER", TYPE_NAME: "Transfer" }],
    DATA: data,
  });
  upstream["/api/project/branch/users"] = people(
    { PRO_ID: "PR3", USER_NAME: "U1", PASSCODES: [{ PUREPOSE: "TRANSFER", IS_LOCKED: 1, PASSCODE_STATUS: "A" }] },
    { PRO_ID: "PR3", USER_NAME: "U2", PASSCODES: [{ PUREPOSE: "TRANSFER", IS_LOCKED: 0, PASSCODE_STATUS: "A" }] },
    { PRO_ID: "PR3", USER_NAME: "U3", PASSCODES: [] },
  );
  const base = { project_id: "PR3", purepose: "TRANSFER" };
  const create = { ...base, passcode: "135790", status: "A", action: "INSERT" };

  assert.equal((await post(cookie, "/api/passcode", { ...create, user_name: "U3", created_by: "FAKE" })).status, 200);
  assert.equal(sent("/api/passcode")[0].body.created_by, "CSE153");
  assert.equal((await post(cookie, "/api/passcode/reset", { ...base, user_name: "U1", new_passcode: "246810", confirm_passcode: "246810" })).status, 200);
  assert.equal(sent("/api/passcode/reset")[0].body.action_by, "CSE153");
  assert.equal((await post(cookie, "/api/passcode/unlock", { ...base, user_name: "U1" })).status, 200);
  assert.equal((await post(cookie, "/api/passcode/update", { ...base, user_name: "U1", status: "U", action: "UPDATE" })).status, 200);

  calls.length = 0;
  for (const [path, body] of [
    ["/api/passcode", { ...create, user_name: "U3", purepose: "OTHER" }], // not a type of the system
    ["/api/passcode", { ...create, user_name: "U3", action: "DELETE" }],
    ["/api/passcode", { ...create, user_name: "U3", status: "U" }],
    ["/api/passcode/update", { ...base, user_name: "U1", status: "U", action: "DELETE" }],
    ["/api/passcode/update", { ...base, user_name: "U3", status: "U", action: "UPDATE" }], // has none
    ["/api/passcode/reset", { ...base, user_name: "U3", new_passcode: "246810", confirm_passcode: "246810" }],
    ["/api/passcode/unlock", { ...base, user_name: "U2" }], // not locked: would lock it
    ["/api/passcode/unlock", { ...base, user_name: "OTHER" }], // not listed
    ["/api/passcode/unlock", { ...base, project_id: "PR4", user_name: "U1" }], // the list is of PR3
    ["/api/passcode/change", { ...base, user_name: "U1", old_passcode: "111111" }],
  ]) {
    assert.equal((await post(cookie, path, body)).status, 403, `${path} ${JSON.stringify(body)}`);
  }
  assert.equal(calls.filter((c) => c.path.startsWith("/api/passcode")).length, 0);

  // An assistant: their own reset and unlock, never create or on / off
  upstream["/api/project/branch/users"] = people({
    PRO_ID: "PR3",
    USER_NAME: "CSE153",
    IS_SELF: true,
    PASSCODES: [{ PUREPOSE: "TRANSFER", IS_LOCKED: 1, PASSCODE_STATUS: "A" }],
  });
  const own = { ...base, user_name: "CSE153" };
  assert.equal((await post(cookie, "/api/passcode/unlock", own)).status, 200);
  assert.equal((await post(cookie, "/api/passcode/update", { ...own, status: "U", action: "UPDATE" })).status, 403);
  assert.equal((await post(cookie, "/api/passcode", { ...create, user_name: "CSE153" })).status, 403);
});

test("passcode types of a system: read by anyone, set by ADMIN / DEV as the session user", async () => {
  upstream["/api/project/passcode-types"] = rows();
  const general = await login(1800, "GENERAL");
  assert.equal((await post(general, "/api/project/passcode-types", { project_id: "PR3", type_codes: "TRANSFER" })).status, 403);
  assert.equal((await get(general, "/api/project/passcode-types", { project_id: "PR3" })).status, 200);
  const admin = await login(1800, "ADMIN");
  assert.equal((await post(admin, "/api/project/passcode-types", { project_id: "PR3", type_codes: "TRANSFER", action_by: "FAKE" })).status, 200);
  assert.equal(sent("/api/project/passcode-types").at(-1).body.action_by, "CSE153");
});
