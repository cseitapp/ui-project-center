import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const s = await createJiti(import.meta.url).import("../app/utils/sessionList.ts");

test("sessionReason knows the API reasons and keeps what an admin typed", () => {
  assert.deepEqual(s.sessionReason("LOGOUT"), { key: "reasonLogout", note: "" });
  assert.deepEqual(s.sessionReason("refresh token reuse"), { key: "reasonTokenReuse", note: "" });
  assert.deepEqual(s.sessionReason("SESSION LIMIT"), { key: "reasonSessionLimit", note: "" });
  assert.deepEqual(s.sessionReason("ADMIN REVOKE: lost phone"), { key: "reasonAdmin", note: "lost phone" });
  assert.deepEqual(s.sessionReason("SOMETHING NEW"), { key: null, note: "SOMETHING NEW" });
  assert.deepEqual(s.sessionReason(null), { key: null, note: "" });
});

test("isTokenReuse spots a copied refresh token", () => {
  assert.ok(s.isTokenReuse("REFRESH TOKEN REUSE"));
  assert.ok(!s.isTokenReuse("LOGOUT"));
  assert.ok(!s.isTokenReuse(null));
});

test("countByStatus counts each status", () => {
  const list = ["A", "A", "R", "E", "R", "R"].map((x) => ({ SESSION_STATUS: x }));
  assert.deepEqual(s.countByStatus(list), { all: 6, A: 2, R: 3, E: 1 });
});

test("tokenChain follows each token's parent", () => {
  const t = (id, parent) => ({ TOKEN_ID: id, PARENT_TOKEN_ID: parent });
  const ids = (list) => list.map((x) => x.TOKEN_ID);
  assert.deepEqual(ids(s.tokenChain([t(3, 2), t(1, null), t(2, 1)])), [1, 2, 3]);
  // a token used twice gives two children: both are shown, in id order
  assert.deepEqual(ids(s.tokenChain([t(1, null), t(2, 1), t(3, 1), t(4, 2)])), [1, 2, 4, 3]);
  // parent deleted: starts its own run
  assert.deepEqual(ids(s.tokenChain([t(5, 4), t(6, 5)])), [5, 6]);
  assert.deepEqual(s.tokenChain([]), []);
});

test("deviceLabel names the browser and the system", () => {
  const cases = [
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", "Chrome · Windows"],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0", "Edge · Windows"],
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1", "Safari · iOS"],
    ["Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36", "Samsung Internet · Android"],
    ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0", "Firefox · macOS"],
    ["Dart/3.5 (dart:io)", "App (Dart)"],
    ["PostmanRuntime/7.43.0", "PostmanRuntime/7.43.0"],
    ["", ""],
    [null, ""],
  ];
  for (const [ua, label] of cases) assert.equal(s.deviceLabel(ua), label, String(ua));
});
