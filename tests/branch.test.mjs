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

test("passcode chips: state of each type the system uses, and what may be done", () => {
  const types = [{ TYPE_CODE: "TRANSFER", TYPE_NAME: "Transfer" }, { TYPE_CODE: "PAY" }, { TYPE_CODE: "SIGN" }, { TYPE_CODE: "LOCK" }];
  const person = {
    PASSCODES: [
      { PUREPOSE: "transfer", IS_LOCKED: 0, PASSCODE_STATUS: "A" },
      { PUREPOSE: "PAY", IS_LOCKED: 0, PASSCODE_STATUS: "U" },
      { PUREPOSE: "LOCK", IS_LOCKED: 1, PASSCODE_STATUS: "A" },
      { PUREPOSE: "OTHER", IS_LOCKED: 1, PASSCODE_STATUS: "A" }, // not a type of the system
    ],
  };
  const pick = (c) => [c.code, c.name, c.state, c.canAdd, c.canReset, c.canUnlock, c.canToggle];
  assert.deepEqual(b.passcodeChips(person, types).map(pick), [
    ["TRANSFER", "Transfer", "on", false, true, false, true],
    ["PAY", "PAY", "off", false, false, false, true],
    ["SIGN", "SIGN", "none", true, false, false, false],
    ["LOCK", "LOCK", "locked", false, false, true, true],
  ]);
  // Oneself: never add or turn on / off
  const own = b.passcodeChips({ ...person, IS_SELF: true }, types).map((c) => [c.canAdd, c.canToggle]);
  assert.ok(own.every(([add, toggle]) => !add && !toggle));
  assert.deepEqual(b.passcodeChips({}, []), []);
});

test("passcode tab: filter by type and state, locked first, bulk unlock of the locked ones", () => {
  const types = [{ TYPE_CODE: "PAYSLIP" }, { TYPE_CODE: "LEAVE" }];
  const pc = (PUREPOSE, IS_LOCKED, PASSCODE_STATUS = "A") => ({ PUREPOSE, IS_LOCKED, PASSCODE_STATUS });
  const people = [
    { USER_NAME: "A", FULL_NAME_LA: "A", PASSCODES: [pc("PAYSLIP", 0)] },
    { USER_NAME: "B", FULL_NAME_LA: "B", PASSCODES: [pc("PAYSLIP", 1), pc("LEAVE", 1)] },
    { USER_NAME: "C", FULL_NAME_LA: "C", PASSCODES: [pc("LEAVE", 1), pc("PAYSLIP", 0, "U")] },
    { USER_NAME: "D", FULL_NAME_LA: "D" },
  ];
  const names = (list) => list.map((u) => u.USER_NAME);
  assert.deepEqual(names(b.filterByPasscode(people, types)), ["A", "B", "C", "D"]);
  assert.deepEqual(names(b.filterByPasscode(people, types, null, "locked")), ["B", "C"]);
  assert.deepEqual(names(b.filterByPasscode(people, types, "payslip", "locked")), ["B"]);
  assert.deepEqual(names(b.filterByPasscode(people, types, "PAYSLIP", "none")), ["D"]);
  assert.deepEqual(names(b.filterByPasscode(people, types, null, "off")), ["C"]);
  assert.deepEqual(names(b.filterByPasscode(people, types, "LEAVE")), ["A", "B", "C", "D"]);
  assert.deepEqual(names(b.sortByPasscode(people, types)), ["B", "C", "A", "D"]);

  const plan = b.passcodeUnlockPlan(people, types);
  assert.deepEqual(plan.todo.map((x) => [x.person.USER_NAME, x.code]), [["B", "PAYSLIP"], ["B", "LEAVE"], ["C", "LEAVE"]]);
  assert.deepEqual(names(plan.skipped), ["A", "D"]);
  const leave = b.passcodeUnlockPlan(people, types, "PAYSLIP");
  assert.deepEqual(leave.todo.map((x) => [x.person.USER_NAME, x.code]), [["B", "PAYSLIP"]]);
  assert.deepEqual(names(leave.skipped), ["A", "C", "D"]);
});
