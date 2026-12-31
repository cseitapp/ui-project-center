import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const f = await createJiti(import.meta.url).import("../app/utils/projectList.ts");

const list = [
  { PRO_ID: "PR0001", PRO_NAME_LA: "A", PRO_NAME_EN: "Center", PRO_STATUS: "A", PRO_TYPE: "W", GROUP_ID: 1 },
  { PRO_ID: "PR0002", PRO_NAME_LA: "B", PRO_NAME_EN: "Leave", PRO_STATUS: "D", PRO_TYPE: "A", GROUP_ID: 1 },
  { PRO_ID: "PR0003", PRO_NAME_LA: "C", PRO_NAME_EN: "Pay", PRO_STATUS: "A", PRO_TYPE: "W", GROUP_ID: 2 },
];
const ids = (xs) => xs.map((x) => x.PRO_ID);

test("matchesProject applies search, status, type, group and my systems", () => {
  const m = (flt) => ids(list.filter((p) => f.matchesProject(p, flt)));
  assert.deepEqual(m({ q: "leave" }), ["PR0002"]);
  assert.deepEqual(m({ q: "pr0003" }), ["PR0003"]);
  assert.deepEqual(m({ status: "A" }), ["PR0001", "PR0003"]);
  assert.deepEqual(m({ type: "W", group: 2 }), ["PR0003"]);
  assert.deepEqual(m({ only: new Set(["PR0002"]) }), ["PR0002"]);
  assert.deepEqual(m({}), ["PR0001", "PR0002", "PR0003"]);
});

test("countStatuses counts each status under the other filters", () => {
  assert.deepEqual(f.countStatuses(list, { status: "D" }), { all: 3, A: 2, D: 1 });
  assert.deepEqual(f.countStatuses(list, { group: 1 }), { all: 2, A: 1, D: 1 });
});

test("managedBy keeps the systems I actively manage", () => {
  const managers = [
    { PRO_ID: "PR0001", USER_NAME: "cse1", MN_STATUS: "A" },
    { PRO_ID: "PR0002", USER_NAME: "CSE1", MN_STATUS: "U" },
    { PRO_ID: "PR0003", USER_NAME: "CSE2", MN_STATUS: "A" },
  ];
  assert.deepEqual([...f.managedBy(managers, "CSE1")], ["PR0001"]);
  assert.deepEqual([...f.managedBy(managers, "")], []);
});

test("filters go to the URL and back; unknown values are dropped", () => {
  const q = f.filterToQuery({ q: " pay ", status: "A", type: null, group: 2, mine: true, view: "group" });
  assert.deepEqual(q, { q: "pay", status: "A", group: "2", mine: "1", view: "group" });
  assert.deepEqual(f.filterFromQuery(q, ["A", "D"], ["W"]), { q: "pay", status: "A", type: null, group: 2, mine: true, view: "group" });
  assert.deepEqual(f.filterFromQuery({ status: "X", type: "Z", group: "x", view: "cards" }, ["A"], ["W"]), {
    q: "", status: null, type: null, group: null, mine: false, view: "table",
  });
});

test("deleteBlockers: roles or menus left block deleting", () => {
  assert.deepEqual(f.deleteBlockers({ ROLE_COUNT: 2, MENU_COUNT: 0 }), { roles: 2, menus: 0, blocked: true });
  assert.deepEqual(f.deleteBlockers({ ROLE_COUNT: 0, MENU_COUNT: 0 }), { roles: 0, menus: 0, blocked: false });
  assert.equal(f.deleteBlockers(null).blocked, false);
});
