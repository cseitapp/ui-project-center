import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const b = await createJiti(import.meta.url).import("../app/utils/branch.ts");

test("a branch manager is an active B with a branch, or an active S", () => {
  const managers = [
    { USER_NAME: "cse1", MN_TYPE: "B", MN_STATUS: "A", BR_CODE: "B1" },
    { USER_NAME: "CSE2", MN_TYPE: "D", MN_STATUS: "A", BR_CODE: "B1" },
    { USER_NAME: "CSE3", MN_TYPE: "B", MN_STATUS: "I", BR_CODE: "B1" },
    { USER_NAME: "CSE4", MN_TYPE: "B", MN_STATUS: "A", BR_CODE: "" },
    { USER_NAME: "CSE5", MN_TYPE: "S", MN_STATUS: "A", BR_CODE: "" },
    { USER_NAME: "CSE6", MN_TYPE: "S", MN_STATUS: "I", BR_CODE: "B1" },
  ];
  // CSE5 is an assistant: every branch, no branch needed
  for (const name of ["CSE1", "CSE5"]) assert.equal(b.isBranchManager(managers, name), true, name);
  for (const name of ["CSE2", "CSE3", "CSE4", "CSE6", "", null]) assert.equal(b.isBranchManager(managers, name), false);
});

test("branches with people but no branch manager, most people first", () => {
  const people = [
    { BR_CODE: "B1", BR_NAME: "Main" },
    { BR_CODE: "B2", BR_NAME: "North" },
    { BR_CODE: "B3", BR_NAME: "South" },
    { BR_CODE: "B3", BR_NAME: "South" },
    { BR_CODE: "", BR_NAME: "" },
  ];
  const managers = [
    { USER_NAME: "X", MN_TYPE: "B", MN_STATUS: "A", BR_CODE: "B1" },
    { USER_NAME: "Y", MN_TYPE: "D", MN_STATUS: "A", BR_CODE: "B2" },
    { USER_NAME: "Z", MN_TYPE: "B", MN_STATUS: "I", BR_CODE: "B2" },
  ];
  assert.deepEqual(b.branchesWithoutManager(people, managers).map((r) => [r.BR_CODE, r.count]), [["B3", 2], ["B2", 1]]);
});

test("people are searched by name, user name or id, locked first", () => {
  const rows = [
    { USER_NAME: "CSE2", FULL_NAME_LA: "ບີ", FULL_NAME_EN: "Bee", IS_LOCK: 0 },
    { USER_NAME: "CSE1", FULL_NAME_LA: "ເອ", FULL_NAME_EN: "Ay", EMP_ID: 901, IS_LOCK: 1 },
  ];
  assert.deepEqual(b.searchPeople(rows, " bee ").map((r) => r.USER_NAME), ["CSE2"]);
  assert.deepEqual(b.searchPeople(rows, "901").map((r) => r.USER_NAME), ["CSE1"]);
  assert.equal(b.searchPeople(rows, "").length, 2);
  assert.deepEqual(b.sortPeople(rows).map((r) => r.USER_NAME), ["CSE1", "CSE2"]);
});

test("a bulk action skips who it does not apply to", () => {
  const rows = [
    { USER_NAME: "A", HAS_DEVICE: true, IS_LOCK: 1 },
    { USER_NAME: "B", HAS_DEVICE: false, IS_LOCK: 0 },
    { USER_NAME: "C", HAS_DEVICE: true, IS_LOCK: 0 },
    { USER_NAME: "ME", HAS_DEVICE: true, IS_LOCK: 0, IS_SELF: true },
  ];
  const names = ({ todo, skipped }) => [todo.map((r) => r.USER_NAME), skipped.map((r) => r.USER_NAME)];
  // Never one's own device
  assert.deepEqual(names(b.bulkPlan(rows, "device")), [["A", "C"], ["B", "ME"]]);
  assert.deepEqual(names(b.bulkPlan(rows, "unlock")), [["A"], ["B", "C", "ME"]]);
  assert.deepEqual(names(b.bulkPlan(rows, "password")), [["A", "B", "C", "ME"], []]);
});

test("bulk runs one at a time and goes on after a failure", async () => {
  const order = [];
  const { done, failed } = await b.runEachPerson(["A", "B", "C", "D"], async (x) => {
    order.push(x);
    if (x == "B") return { ERROR_CODE: "403", ERROR_DESC: "Permission denied" };
    if (x == "C") throw new Error("offline");
    return { ERROR_CODE: "00" };
  });
  assert.deepEqual(order, ["A", "B", "C", "D"]);
  assert.equal(done, 2);
  assert.deepEqual(failed, [{ item: "B", error: "403: Permission denied" }, { item: "C", error: "offline" }]);
});
