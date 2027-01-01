import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { createJiti } from "jiti";

const a = await createJiti(import.meta.url).import("../app/utils/auditLog.ts");

test("auditChanges lists rows added, removed, and the fields that changed", () => {
  const log = {
    ENTITY: "ROLE",
    BEFORE: [
      { KEY_ID: "3", LABEL: "Old", ROLE_NAME_LA: "Old", ROLE_ORDER: 3, ROLE_NAME_EN: null },
      { KEY_ID: "2", LABEL: "User", ROLE_NAME_LA: "User" },
    ],
    AFTER: [
      { KEY_ID: "2", LABEL: "Staff", ROLE_NAME_LA: "Staff" },
      { KEY_ID: "4", LABEL: "New", ROLE_NAME_LA: "New", ROLE_CODE: "" },
    ],
  };
  assert.deepEqual(a.auditChanges(log), [
    { kind: "changed", key: "2", label: "Staff", fields: [{ field: "ROLE_NAME_LA", before: "User", after: "Staff" }] },
    { kind: "added", key: "4", label: "New", fields: [{ field: "ROLE_NAME_LA", before: null, after: "New" }] },
    {
      kind: "removed",
      key: "3",
      label: "Old",
      fields: [
        { field: "ROLE_NAME_LA", before: "Old", after: null },
        { field: "ROLE_ORDER", before: 3, after: null },
      ],
    },
  ]);
});

test("auditChanges leaves out what the entry already names", () => {
  const log = {
    ENTITY: "USER_ROLE",
    BEFORE: [{ KEY_ID: "500", LABEL: "CSE1", USER_NAME: "CSE1", ROLE_ID: "7", ROLE_NAME_LA: "ພະນັກງານ" }],
    AFTER: [{ KEY_ID: "500", LABEL: "CSE1", USER_NAME: "CSE1", ROLE_ID: "8", ROLE_NAME_LA: "ຜູ້ອະນຸມັດ" }],
  };
  assert.deepEqual(a.auditChanges(log)[0].fields, [{ field: "ROLE_NAME_LA", before: "ພະນັກງານ", after: "ຜູ້ອະນຸມັດ" }]);
  const menus = { ENTITY: "ROLE_MENU", BEFORE: [], AFTER: [{ KEY_ID: "10", LABEL: "Home", ROLE_ID: "7", ROLE_NAME_LA: "Admin" }] };
  assert.deepEqual(a.auditChanges(menus), [{ kind: "added", key: "10", label: "Home", fields: [] }]);
});

test("rows that did not fit are counted, not shown", () => {
  const log = { BEFORE: [], AFTER: [{ KEY_ID: "1", LABEL: "A" }, { MORE: 12 }] };
  assert.equal(a.auditChanges(log).length, 1);
  assert.equal(a.auditMore(log), 12);
  assert.equal(a.auditMore({ BEFORE: null, AFTER: [] }), 0);
});

test("auditSummary puts a change on one line for the CSV file", () => {
  const log = {
    ENTITY: "MENU",
    BEFORE: [{ KEY_ID: "1", LABEL: "Home", PATH: "/home" }, { KEY_ID: "2", LABEL: "Old" }],
    AFTER: [{ KEY_ID: "1", LABEL: "Home", PATH: "/" }, { KEY_ID: "3", LABEL: "New" }],
  };
  const names = { PATH: "Path" };
  assert.equal(a.auditSummary(a.auditChanges(log), (f) => names[f] ?? f), "Home: Path /home → /; + New; − Old");
  assert.equal(a.auditValue(null), "—");
  assert.equal(a.auditValue(0), "0");
});

test("the search finds who changed it and the rows it touched", () => {
  const log = {
    ACTION_BY: "CSE9",
    ACTION_BY_LA: "ທ່ານ ສົມ",
    ACTION_BY_EN: null,
    TARGET: "Admin",
    BEFORE: [],
    AFTER: [{ KEY_ID: "1", LABEL: "Reports" }],
  };
  const text = a.auditSearchText(log);
  for (const q of ["cse9", "ສົມ", "admin", "reports"]) assert.ok(text.includes(q), q);
});

test("the UI server lets the API decide who sees the history", async () => {
  const rules = await readFile(new URL("../server/utils/authorize.ts", import.meta.url), "utf8");
  assert.match(rules, /"GET \/api\/audit": \{\},/);
  // Only reading: no way to change the history through the UI
  assert.doesNotMatch(rules, /"(POST|PUT|DELETE) \/api\/audit/);
});
