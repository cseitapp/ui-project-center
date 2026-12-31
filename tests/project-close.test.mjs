import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
const c = await jiti.import("../app/utils/projectClose.ts");
const s = await jiti.import("../app/utils/sessionList.ts");

test("reopenParam turns a datetime-local value into DD-MM-YYYY HH:MM", () => {
  assert.equal(c.reopenParam("2027-01-05T08:30"), "05-01-2027 08:30");
  assert.equal(c.reopenParam(""), "");
  assert.equal(c.reopenParam(null), "");
  assert.equal(c.reopenParam("05-01-2027"), "");
});

test("a reopening time must be later than now, and may be left out", () => {
  const now = new Date(2027, 0, 5, 8, 30);
  assert.equal(c.minReopenLocal(now), "2027-01-05T08:31");
  assert.equal(c.reopenOk("", now), true);
  assert.equal(c.reopenOk("2027-01-05T08:31", now), true);
  assert.equal(c.reopenOk("2027-01-05T08:30", now), false);
  assert.equal(c.reopenOk("nonsense", now), false);
});

test("isClosed reads IS_CLOSED as a number or text", () => {
  assert.equal(c.isClosed({ IS_CLOSED: 1 }), true);
  assert.equal(c.isClosed({ IS_CLOSED: "1" }), true);
  assert.equal(c.isClosed({ IS_CLOSED: 0 }), false);
  assert.equal(c.isClosed({}), false);
  assert.equal(c.isClosed(null), false);
});

test("sessions ended by closing the system keep the typed reason", () => {
  assert.deepEqual(s.sessionReason("SYSTEM CLOSED: Upgrade"), { key: "reasonSystemClosed", note: "Upgrade" });
  assert.deepEqual(s.sessionReason("ADMIN REVOKE: left"), { key: "reasonAdmin", note: "left" });
});

test("reopenLocal reads the saved time back into the field", () => {
  assert.equal(c.reopenLocal("05-01-2027 08:30"), "2027-01-05T08:30");
  assert.equal(c.reopenLocal(null), "");
  assert.equal(c.reopenParam(c.reopenLocal("05-01-2027 08:30")), "05-01-2027 08:30");
});
