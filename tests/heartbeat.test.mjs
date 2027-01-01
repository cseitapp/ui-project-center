import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
const h = await jiti.import("../app/utils/heartbeat.ts");

test("a heartbeat every 2 minutes, only logged in and with the page visible", () => {
  const base = { loggedIn: true, visible: true, last: 0, now: h.HEARTBEAT_MS };
  assert.equal(h.shouldBeat(base), true);
  assert.equal(h.shouldBeat({ ...base, now: h.HEARTBEAT_MS - 1 }), false);
  assert.equal(h.shouldBeat({ ...base, loggedIn: false }), false);
  assert.equal(h.shouldBeat({ ...base, visible: false }), false);
});

test("coming back to the page sends one at once, unless one went out in the last minute", () => {
  const back = { loggedIn: true, visible: true, last: 1000, returning: true };
  assert.equal(h.shouldBeat({ ...back, now: 1000 + h.RETURN_MS }), true);
  assert.equal(h.shouldBeat({ ...back, now: 1000 + h.RETURN_MS - 1 }), false);
});
