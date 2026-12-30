import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const org = await createJiti(import.meta.url).import("../app/utils/org.ts");

const orgList = [
  {
    BRANCH_ID: 1, BR_CODE: "HQ", BR_NAME: "Head office",
    SECTION_LIST: [
      { SECTION_ID: 10, SEC_NAME: "IT", SEC_NAME_EN: "IT", TEAM_LIST: [{ TEAM_ID: 100, TEAM_NAME: "Dev" }, { TEAM_ID: 101, TEAM_NAME: "Ops" }] },
      { SECTION_ID: 11, SEC_NAME: "HR", SEC_NAME_EN: "HR", TEAM_LIST: [{ TEAM_ID: 110, TEAM_NAME: "Pay" }] },
    ],
  },
  {
    BRANCH_ID: 2, BR_CODE: "SITE", BR_NAME: "Site",
    SECTION_LIST: [{ SECTION_ID: 20, SEC_NAME: "Plant", SEC_NAME_EN: "Plant", TEAM_LIST: [{ TEAM_ID: 200, TEAM_NAME: "Ops" }] }],
  },
];
const details = [
  { ID: 1, USER_NAME: "CSE1", BR_CODE: "site", SECTION_ID: null, TEAM_ID: null, POS_ID: null, SP_USER: null },
  { ID: 2, USER_NAME: "CSE1", BR_CODE: "HQ", SECTION_ID: 11, TEAM_ID: 101, POS_ID: 5, SP_USER: "CSE9" },
  { ID: 3, USER_NAME: "CSE1", BR_CODE: "site", SECTION_ID: 10, TEAM_ID: 200, POS_ID: 5, SP_USER: "CSE8" },
];

// The page's previous code, kept here to show the new helpers give the same result
const oldCollect = (key) => {
  let out = [];
  details.forEach((item) => {
    if (item[key]) { out = out.filter((el) => el != item[key]); out.push(item[key]); }
  });
  return out;
};

test("assigned ids keep each value once, in the order the page showed them", () => {
  assert.deepEqual(org.assignedIds(details), {
    branchCodes: oldCollect("BR_CODE"),
    sectionIds: oldCollect("SECTION_ID"),
    teamIds: oldCollect("TEAM_ID"),
    positionIds: oldCollect("POS_ID"),
    userNames: oldCollect("SP_USER"),
  });
  assert.deepEqual(org.assignedIds(details).branchCodes, ["HQ", "site"]);
});

test("branches, sections and teams are grouped as before", () => {
  assert.deepEqual(org.branchesOf(orgList, ["HQ", "site"]).map((b) => b.BRANCH_ID), [1, 2]);
  assert.deepEqual(org.sectionsOf(orgList, [11, 10]), [
    { BRANCH_ID: 1, BR_CODE: "HQ", BR_NAME: "Head office", SECTION_LIST: [
      { SECTION_ID: 11, SEC_NAME: "HR", SEC_NAME_EN: "HR" },
      { SECTION_ID: 10, SEC_NAME: "IT", SEC_NAME_EN: "IT" },
    ] },
  ]);
  assert.deepEqual(org.teamsOf(orgList, [101, 200]), [
    { BRANCH_ID: 1, BR_CODE: "HQ", BR_NAME: "Head office", SECTION_LIST: [
      { SECTION_ID: 10, SEC_NAME: "IT", SEC_NAME_EN: "IT", TEAM_LIST: [{ TEAM_ID: 101, TEAM_NAME: "Ops" }] },
    ] },
    { BRANCH_ID: 2, BR_CODE: "SITE", BR_NAME: "Site", SECTION_LIST: [
      { SECTION_ID: 20, SEC_NAME: "Plant", SEC_NAME_EN: "Plant", TEAM_LIST: [{ TEAM_ID: 200, TEAM_NAME: "Ops" }] },
    ] },
  ]);
  assert.deepEqual(org.sectionsOf(orgList, []), []);
});

test("a delete finds the row of this employee only", () => {
  assert.equal(org.findAssignment(details, "POS_ID", 5, "cse1").ID, 2);
  assert.equal(org.findAssignment(details, "SP_USER", "CSE8", "CSE1").ID, 3);
  assert.equal(org.findAssignment(details, "POS_ID", 5, "CSE2"), undefined);
  assert.equal(org.findAssignment(details, "POS_ID", 5, undefined), undefined);
  assert.equal(org.isAssigned(details, "TEAM_ID", "101"), true);
  assert.equal(org.isAssigned(details, "TEAM_ID", 110), false);
});
