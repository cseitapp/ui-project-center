import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const u = await createJiti(import.meta.url).import("../app/utils/userList.ts");

test("loginTime reads DD-MM-YYYY with or without time", () => {
  assert.equal(u.loginTime("31-12-2026 08:05:09"), new Date(2026, 11, 31, 8, 5, 9).getTime());
  assert.equal(u.loginTime("01-02-2026"), new Date(2026, 1, 1).getTime());
  assert.equal(u.loginTime(null), 0);
  assert.equal(u.loginTime("bad"), 0);
});

test("matchesStatus sorts users into never, no device and idle", () => {
  const now = new Date(2026, 11, 31, 12).getTime();
  const never = { LAST_LOGIN: null, DEVICE_CODE: null };
  const fresh = { LAST_LOGIN: "30-12-2026 09:00:00", DEVICE_CODE: "dev" };
  const old = { LAST_LOGIN: "01-11-2026 09:00:00", DEVICE_CODE: "dev" };
  assert.ok(u.matchesStatus(never, "all", now));
  assert.ok(u.matchesStatus(never, "never", now));
  assert.ok(!u.matchesStatus(fresh, "never", now));
  assert.ok(u.matchesStatus(never, "noDevice", now));
  assert.ok(!u.matchesStatus(fresh, "noDevice", now));
  assert.ok(u.matchesStatus(old, "idle", now));
  assert.ok(!u.matchesStatus(fresh, "idle", now));
  // Never logged in is its own status, not idle
  assert.ok(!u.matchesStatus(never, "idle", now));
});

test("parseUserIds splits pasted lists and drops repeats", () => {
  assert.deepEqual(u.parseUserIds(" cse001, CSE002\ncse001;cse003\t "), ["CSE001", "CSE002", "CSE003"]);
  assert.deepEqual(u.parseUserIds(""), []);
  assert.deepEqual(u.parseUserIds(null), []);
});

test("toCsv quotes, defuses formulas and starts with a BOM", () => {
  const csv = u.toCsv(["a", "b"], [["x,y", 'say "hi"'], ["=1+1", null]]);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.equal(csv.slice(1), 'a,b\r\n"x,y","say ""hi"""\r\n\'=1+1,\r\n');
});
