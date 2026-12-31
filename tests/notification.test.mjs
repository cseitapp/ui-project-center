import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const n = await createJiti(import.meta.url).import("../app/utils/notification.ts");

test("codes, channels and colours follow the database rules", () => {
  assert.equal(n.isTypeCode(" approve_leave "), true);
  assert.equal(n.isTypeCode("bad code"), false);
  assert.equal(n.isGroupCode("E-DOCUMENT"), true);
  assert.equal(n.isGroupCode("A_VERY_LONG_CODE"), false); // 16: PUSH_ + it is over 20
  assert.equal(n.isChannelId("cse_time_in_out"), true);
  assert.equal(n.isChannelId("bad channel"), false);
  assert.equal(n.isHexColor("#F87217"), true);
  assert.equal(n.isHexColor("F87217"), false);
});

test("textOn picks dark text on light colours and white on dark ones", () => {
  assert.equal(n.textOn("#FFFFFF"), "#1f2937");
  assert.equal(n.textOn("#16F529"), "#1f2937");
  assert.equal(n.textOn("#0059FF"), "#ffffff");
  assert.equal(n.textOn("#C41E3A"), "#ffffff");
  assert.equal(n.textOn(null), "#1f2937");
});

const rows = [
  { USER_NAME: "u1", NOTI_CODE: "LEAVE", ST_STATUS: "I" },
  { USER_NAME: "U1", NOTI_CODE: "general", ST_STATUS: "I" },
  { USER_NAME: "U2", NOTI_CODE: "LEAVE", ST_STATUS: "A" },
  { USER_NAME: "U3", NOTI_CODE: "LEAVE", ST_STATUS: "I" },
];

test("push off is counted per group and per person", () => {
  assert.deepEqual([...n.pushOffByCode(rows)], [["LEAVE", 2], ["GENERAL", 1]]);
  assert.deepEqual(n.peopleWithPushOff(rows).map((p) => [p.USER_NAME, p.codes]), [["u1", ["GENERAL", "LEAVE"]], ["U3", ["LEAVE"]]]);
});

test("a person's switches cover active groups and are on unless turned off", () => {
  const codes = [
    { NOTI_CODE: "GENERAL", NOTI_STATUS: "A" },
    { NOTI_CODE: "LEAVE", NOTI_STATUS: "A" },
    { NOTI_CODE: "E-DOCUMENT", NOTI_STATUS: "U" },
    { NOTI_CODE: "MEETING", NOTI_STATUS: null },
  ];
  assert.deepEqual(n.switchesOf(codes, rows, "U1"), [
    { code: "GENERAL", on: false },
    { code: "LEAVE", on: false },
    { code: "MEETING", on: true },
  ]);
  assert.deepEqual(n.switchesOf(codes, rows, "U2").map((s) => s.on), [true, true, true]);
});

test("pictures live in the system folder and load through the UI server", () => {
  assert.equal(n.pictureFolder("PR0001"), "/PR0001/NOTIFICATION_TYPE");
  assert.equal(n.pictureUrl("/PR0001/NOTIFICATION_TYPE/a b.png"), "/api/file/download?path=%2FPR0001%2FNOTIFICATION_TYPE%2Fa%20b.png");
  assert.equal(n.pictureUrl(null), "");
});

test("email rows: counts, missing addresses, order and search", () => {
  const rows = [
    { USER_NAME: "B", FULL_NAME_LA: "Bee", EMAIL: "b@x.la", ST_STATUS: "U" },
    { USER_NAME: "A", FULL_NAME_LA: "Aa", EMAIL: " ", ST_STATUS: "A" },
    { USER_NAME: "C", FULL_NAME_LA: "Cee", EMAIL: "c@x.la", ST_STATUS: "A" },
  ];
  assert.deepEqual(n.emailCounts(rows), { on: 2, off: 1, missing: 1 });
  assert.equal(n.emailMissing(rows[1]), true);
  assert.equal(n.emailMissing(rows[0]), false); // off: not missing anything
  assert.deepEqual(n.sortEmailRows(rows).map((r) => r.USER_NAME), ["A", "C", "B"]);
  assert.deepEqual(n.searchEmailRows(rows, " C@X ").map((r) => r.USER_NAME), ["C"]);
  assert.equal(n.searchEmailRows(rows, "").length, 3);
});

test("people to add are those not receiving yet, once each", () => {
  const rows = [{ USER_NAME: "a", ST_STATUS: "A" }, { USER_NAME: "B", ST_STATUS: "U" }];
  const people = [{ USER_NAME: "A" }, { USER_NAME: "b" }, { USER_NAME: "B" }, { USER_NAME: "C" }];
  assert.deepEqual(n.notReceiving(people, rows).map((p) => p.USER_NAME), ["b", "C"]);
  assert.equal(n.userNamesParam([" cse1 ", "CSE1", "", "cse2"]), "CSE1,CSE2");
  assert.equal(n.userNamesParam(Array.from({ length: 250 }, (_, i) => "U" + i)).split(",").length, 200);
});
