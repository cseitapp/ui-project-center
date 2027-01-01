import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const f = await createJiti(import.meta.url).import("../app/utils/loginForm.ts");

const memory = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), m };
};

test("keepRememberedId keeps a trimmed id only when asked", () => {
  const s = memory();
  f.keepRememberedId(s, "  CSE0123 ", true);
  assert.equal(f.readRememberedId(s), "CSE0123");
  f.keepRememberedId(s, "CSE0123", false);
  assert.equal(f.readRememberedId(s), "");
  assert.equal(s.m.size, 0);
});

test("keepRememberedId forgets instead of keeping an empty id", () => {
  const s = memory();
  f.keepRememberedId(s, "CSE0123", true);
  f.keepRememberedId(s, "   ", true);
  assert.equal(s.m.size, 0);
});

test("readRememberedId is empty when nothing was kept", () => {
  assert.equal(f.readRememberedId(memory()), "");
});

test("only the id is stored, under its own key", () => {
  const s = memory();
  f.keepRememberedId(s, "CSE0123", true);
  assert.deepEqual([...s.m.keys()], [f.REMEMBERED_ID_KEY]);
});

const texts = { failed: "Sign-in failed", unreachable: "Cannot reach the server" };

test("loginMessage shows the API's words and code", () => {
  assert.deepEqual(f.loginMessage({ ERROR_CODE: "01", ERROR_DESC: " Wrong password " }, texts), { text: "Wrong password", code: "01" });
  assert.deepEqual(f.loginMessage({ ERROR_CODE: "CLS", ERROR_DESC: "" }, texts), { text: "Sign-in failed", code: "CLS" });
});

test("loginMessage says the server is unreachable when there is no answer", () => {
  assert.deepEqual(f.loginMessage(null, texts), { text: "Cannot reach the server", code: "" });
  assert.deepEqual(f.loginMessage({}, texts), { text: "Cannot reach the server", code: "" });
});
