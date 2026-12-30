import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
globalThis.ResponseModelConvert = (await jiti.import("../app/types/responseModel.ts")).ResponseModelConvert;
const api = await jiti.import("../app/composables/useApi.ts");
Object.assign(globalThis, api);

let calls;
let answer;
api.bindNuxtApp({
  $env: { serverProjectCenter: "/api/projectCenter" },
  $t: (key) => key,
  $apiFetch: async (url, options) => {
    calls.push({ url, options });
    return answer();
  },
});
const ok = (DATA = []) => () => ({ ERROR_CODE: "00", ERROR_DESC: "", DATA });

test("GET sends path and body in the query, other methods in the body", async () => {
  calls = [];
  answer = ok();
  await api.apiGet("/api/role", { id: 1 });
  await api.apiPost("/api/role", { id: 2 });
  await api.apiPut("/api/login/password/reset", { id: 3 });
  assert.deepEqual(calls, [
    { url: "/api/projectCenter", options: { method: "GET", params: { path: "/api/role", body: { id: 1 } } } },
    { url: "/api/projectCenter", options: { method: "POST", body: { path: "/api/role", body: { id: 2 } } } },
    { url: "/api/projectCenter", options: { method: "PUT", body: { path: "/api/login/password/reset", body: { id: 3 } } } },
  ]);
});

test("uploads go straight to the UI server route", async () => {
  calls = [];
  answer = ok();
  const form = new FormData();
  await api.apiUpload("/api/file/upload", form);
  assert.deepEqual(calls, [{ url: "/api/file/upload", options: { method: "POST", body: form } }]);
});

test("a failed call rejects with its message; a malformed answer with somthingWrong", async () => {
  answer = () => { throw new Error("[GET] 502"); };
  await assert.rejects(api.apiGet("/api/role"), (e) => e === "[GET] 502");
  answer = () => ({ unexpected: true });
  await assert.rejects(api.apiGet("/api/role"), (e) => e === "somthingWrong");
});

test("a refusal still resolves, and dataOf gives its rows only on success", async () => {
  answer = () => ({ ERROR_CODE: "01", ERROR_DESC: "No data", DATA: [{ a: 1 }] });
  const refused = await api.apiGet("/api/role");
  assert.equal(refused.ERROR_CODE, "01");
  assert.deepEqual(api.dataOf(refused), []);
  assert.deepEqual(api.dataOf({ ERROR_CODE: "00", DATA: [{ a: 1 }] }), [{ a: 1 }]);
});

test("stores keep the state an answer brings", async () => {
  globalThis.defineStore = (_name, options) => () => {
    const store = options.state();
    for (const [name, action] of Object.entries(options.actions)) store[name] = action.bind(store);
    return store;
  };
  globalThis.roleService = (await jiti.import("../app/services/role.ts")).roleService;
  const { useRoleStore } = await jiti.import("../app/stores/role.ts");
  const store = useRoleStore();
  answer = ok([{ ROLE_CODE: "ADMIN" }]);
  assert.equal((await store.acGetRoleList({})).ERROR_CODE, "00");
  assert.deepEqual(store.roleList, [{ ROLE_CODE: "ADMIN" }]);
  answer = () => ({ ERROR_CODE: "01", ERROR_DESC: "", DATA: [] });
  await store.acGetRoleList({});
  assert.deepEqual(store.roleList, []);
});

// Stores reach the API only through services, and services only through useApi
test("no store or service calls $apiFetch or useNuxtApp itself", async () => {
  for (const dir of ["stores", "services"]) {
    const url = new URL(`../app/${dir}/`, import.meta.url);
    for (const file of await readdir(url)) {
      const text = await readFile(new URL(file, url), "utf8");
      assert.doesNotMatch(text, /\$apiFetch|useNuxtApp\(/, `${dir}/${file}`);
    }
  }
});
