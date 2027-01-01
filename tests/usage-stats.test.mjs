import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { createJiti } from "jiti";

const u = await createJiti(import.meta.url).import("../app/utils/usageStats.ts");

const day = (d, logins, users, active) => ({ USAGE_DATE: d, LOGINS: logins, LOGIN_USERS: users, ACTIVE_USERS: active });

test("fillDays gives every day of the period, ending on the API's today", () => {
  const rows = [day("2026-12-28", 5, 4, null), day("2026-12-30", 8, 6, 9), day("2027-01-01", 3, 3, 7)];
  const out = u.fillDays(rows, 7);
  assert.deepEqual(out.map((d) => d.USAGE_DATE), ["2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"]);
  // Before the first day that knows active people: not known. After: a missing day had nobody.
  assert.deepEqual(out.map((d) => d.ACTIVE_USERS), [null, null, null, null, 9, 0, 7]);
  assert.deepEqual(out.map((d) => d.LOGINS), [0, 0, 5, 0, 8, 0, 3]);
  assert.deepEqual(u.fillDays([], 7), []);
});

test("fillDays crosses months and leap days", () => {
  const out = u.fillDays([day("2028-03-01", 1, 1, 1)], 3);
  assert.deepEqual(out.map((d) => d.USAGE_DATE), ["2028-02-28", "2028-02-29", "2028-03-01"]);
});

test("niceScale rounds the top of the axis", () => {
  assert.deepEqual(u.niceScale(0), { max: 4, ticks: [0, 1, 2, 3, 4] });
  assert.deepEqual(u.niceScale(37), { max: 40, ticks: [0, 10, 20, 30, 40] });
  assert.deepEqual(u.niceScale(9), { max: 10, ticks: [0, 2.5, 5, 7.5, 10] });
  assert.equal(u.niceScale(1234).max, 1500);
});

test("hourGrid, heatLevel and busiestHour read the weekday × hour logins", () => {
  const hours = [{ DOW: 0, HOUR_OF_DAY: 8, LOGINS: 40 }, { DOW: 4, HOUR_OF_DAY: 14, LOGINS: 10 }, { DOW: 9, HOUR_OF_DAY: 1, LOGINS: 5 }];
  const { grid, max } = u.hourGrid(hours);
  assert.equal(grid.length, 7);
  assert.equal(grid[0][8], 40);
  assert.equal(max, 40);
  assert.deepEqual([0, 1, 10, 20, 40].map((v) => u.heatLevel(v, max)), [0, 1, 1, 2, 4]);
  assert.deepEqual(u.busiestHour(hours), { dow: 0, hour: 8, logins: 40 });
  assert.equal(u.busiestHour([]), null);
});

test("a system is unused after 30 days without anyone, or when never used", () => {
  assert.ok(u.isIdle({ IDLE_DAYS: 30, LAST_USED_AT: "01-12-2026 08:00" }));
  assert.ok(u.isIdle({ IDLE_DAYS: null, LAST_USED_AT: null }));
  assert.ok(!u.isIdle({ IDLE_DAYS: 3, LAST_USED_AT: "29-12-2026 08:00" }));
});

test("usageTotals: logins of the period, and today's people", () => {
  const days = [day("2026-12-31", 5, 4, 6), day("2027-01-01", 3, 2, null)];
  assert.deepEqual(u.usageTotals(days), { logins: 8, activeToday: 2 });
  assert.equal(u.shortDate("2027-01-09"), "09-01");
  assert.equal(u.longDate("2027-01-09"), "09-01-2027");
});

test("the UI server lets the API scope the usage to the caller's systems", async () => {
  const rules = await readFile(new URL("../server/utils/authorize.ts", import.meta.url), "utf8");
  assert.match(rules, /"GET \/api\/usage": \{\},/);
});

test("the chart starts on active people only once most days know them", () => {
  assert.equal(u.defaultMetric([day("a", 1, 1, null), day("b", 1, 1, null), day("c", 1, 1, 3)]), "LOGIN_USERS");
  assert.equal(u.defaultMetric([day("a", 1, 1, null), day("b", 1, 1, 2), day("c", 1, 1, 3)]), "ACTIVE_USERS");
  assert.equal(u.defaultMetric([]), "ACTIVE_USERS");
});
