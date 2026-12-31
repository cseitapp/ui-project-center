// Every call the UI server makes to Project Center carries the user's access token, so the
// API can run with JWT_CHECK=on. Only login and refresh go without one (they make it).
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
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
  .post("/upload", await load("api/file/upload.post.ts"))
  .get("/proxy", await load("api/projectCenter/.get.ts"))
  .post("/proxy", await load("api/projectCenter/.post.ts"))
  .put("/proxy", await load("api/projectCenter/.put.ts"));
const app = h3.createApp();
app.use(await load("middleware/auth.ts"));
app.use(router);
const send = h3.toWebHandler(app);

const NO_TOKEN_NEEDED = new Set(["/api/auth/login", "/api/auth/refresh"]);

let calls;
let upstream;
beforeEach(() => {
  setAuthSessionStoreForTests(createAuthSessionStore());
  calls = [];
  upstream = {};
  globalThis.$fetch = async (url, options) => {
    const path = String(url).slice(runtime.projectCenterPath.length);
    calls.push({ path, headers: options.headers ?? {} });
    if (upstream[path]) return upstream[path](options);
    return { ERROR_CODE: "00", ERROR_DESC: "Successful", DATA: [] };
  };
});

const ACCESS = `h.${Buffer.from(JSON.stringify({ roles: { COMMUNITY: "ADMIN" } })).toString("base64url")}.access-1`;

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

async function login() {
  upstream["/api/auth/login"] = () => ({
    ERROR_CODE: "00",
    ERROR_DESC: "Successful",
    DATA: [{ USER_NAME: "CSE153", ROLE_ID: "7", BR_CODE: "B1", ACCESS_TOKEN: ACCESS, REFRESH_TOKEN: "refresh-1", EXPIRES_IN: 1800 }],
  });
  const response = await request("/login", { method: "POST", body: { userName: "CSE153", password: "pw" } });
  assert.equal(response.status, 200);
  return response.headers.getSetCookie()[0].split(";")[0];
}

test("every call to Project Center after login sends the access token", async () => {
  const cookie = await login();
  // like the API: a password change answers with the new session's tokens
  upstream["/api/auth/password/change"] = () => ({
    ERROR_CODE: "00",
    ERROR_DESC: "Successful",
    DATA: [{ ACCESS_TOKEN: ACCESS, REFRESH_TOKEN: "refresh-2", EXPIRES_IN: 1800 }],
  });
  const form = new FormData();
  form.append("path", "/COMMUNITY/GUIDELINE");
  form.append("files", new Blob(["x"]), "a.txt");
  const requests = [
    ["/proxy?path=/api/user&body=%7B%7D", {}],
    ["/proxy", { method: "POST", body: { path: "/api/role/user", body: {} } }],
    // checks the target account through Project Center first (authorize.ts)
    ["/proxy", { method: "PUT", body: { path: "/api/login/password/reset", body: { user_name: "CSE100", new_password: "123456" } } }],
    // own password change goes to /api/auth/password/change
    ["/proxy", { method: "PUT", body: { path: "/api/login/password/change", body: { user_name: "cse153", password: "a", new_password: "b" } } }],
    ["/upload", { method: "POST", body: form }],
    ["/logout", { method: "POST" }],
  ];
  for (const [path, options] of requests) {
    const response = await request(path, { cookie, ...options });
    assert.equal(response.status, 200, `${options.method ?? "GET"} ${path}`);
  }

  const reached = calls.filter((c) => !NO_TOKEN_NEEDED.has(c.path));
  for (const path of ["/api/user", "/api/role/user", "/api/login/password/reset", "/api/auth/password/change", "/api/files/upload", "/api/auth/logout"]) {
    assert.ok(reached.some((c) => c.path === path), `${path} was not called`);
  }
  for (const call of reached) {
    assert.equal(call.headers.Authorization, `Bearer ${ACCESS}`, call.path);
    assert.equal(call.headers["x-api-key"], "test-api-key", call.path);
  }
});

// Guards the code that isn't covered above (and code added later): wherever the server
// builds a Project Center address, the token has to go with it.
async function sourceFiles(dir) {
  const out = [];
  for (const entry of await readdir(new URL(dir, import.meta.url), { withFileTypes: true })) {
    const path = `${dir}${entry.name}`;
    if (entry.isDirectory()) out.push(...(await sourceFiles(`${path}/`)));
    else if (/\.(ts|js|mjs|vue)$/.test(entry.name)) {
      out.push({ path, text: await readFile(new URL(path, import.meta.url), "utf8") });
    }
  }
  return out;
}

test("server code never calls Project Center without the access token", async () => {
  const files = await sourceFiles("../server/");
  const callers = files.filter((f) => /projectCenterPath|projectCenterUrl\(/.test(f.text) && !f.path.endsWith("utils/projectCenter.ts"));
  assert.ok(callers.length > 0);
  for (const file of callers) {
    if (file.path.endsWith("utils/jwtAuth.ts")) {
      // login / refresh / logout / password change: only /api/auth/*, token added when there is one
      for (const [url] of file.text.matchAll(/projectCenterPath\}?[^`"'\n]*/g)) {
        assert.match(url, /\/api\/auth\//, `${file.path}: ${url}`);
      }
      assert.match(file.text, /Authorization: `Bearer \$\{accessToken\}`/);
      continue;
    }
    assert.match(file.text, /projectCenterHeaders\(event\)/, `${file.path} calls Project Center without projectCenterHeaders(event)`);
    assert.doesNotMatch(file.text, /["']x-api-key["']\s*:/, `${file.path} builds its own headers`);
  }
});

test("request handlers check the session before they call Project Center", async () => {
  const handlers = (await sourceFiles("../server/api/")).filter((f) =>
    /projectCenterHeaders\(event\)|authorize\(event/.test(f.text));
  assert.ok(handlers.length > 0);
  for (const file of handlers) {
    const checked = file.text.indexOf("await isAuth(event)");
    assert.ok(checked >= 0, `${file.path} does not await isAuth(event)`);
    const firstUse = Math.min(...["projectCenterHeaders(event)", "authorize(event"]
      .map((s) => file.text.indexOf(s)).filter((i) => i >= 0));
    assert.ok(checked < firstUse, `${file.path} uses the token before isAuth(event)`);
  }
});

test("the browser never gets the Project Center address or api key", async () => {
  for (const file of await sourceFiles("../app/")) {
    assert.doesNotMatch(file.text, /projectCenterPath|projectCenterApiKey|x-api-key/i, file.path);
  }
  const nuxtConfig = await readFile(new URL("../nuxt.config.ts", import.meta.url), "utf8");
  const publicPart = nuxtConfig.slice(nuxtConfig.indexOf("public:"));
  assert.doesNotMatch(publicPart, /PROJECT_CENTER_PATH|PROJECT_CENTER_X_API_KEY|projectCenterApiKey/);
});

test("a session revoked by an admin ends here too and sends the browser to login", async () => {
  const cookie = await login();
  upstream["/api/user"] = () => ({ ERROR_CODE: "401", ERROR_DESC: "Session revoked", DATA: [] });
  const revoked = await request("/proxy?path=/api/user&body=%7B%7D", { cookie });
  assert.equal(revoked.status, 401);

  // the UI session is gone, so the next call does not reach Project Center
  delete upstream["/api/user"];
  const before = calls.length;
  const next = await request("/proxy", { cookie, method: "POST", body: { path: "/api/role/user", body: {} } });
  assert.equal(next.status, 401);
  assert.ok(!calls.slice(before).some((c) => c.path === "/api/role/user"));
});

test("other answers with code 401 are passed on as they are", async () => {
  const cookie = await login();
  upstream["/api/user"] = () => ({ ERROR_CODE: "401", ERROR_DESC: "Unauthorized", DATA: [] });
  const response = await request("/proxy?path=/api/user&body=%7B%7D", { cookie });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ERROR_DESC, "Unauthorized");
});
