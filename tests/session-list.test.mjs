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
