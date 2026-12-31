import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const f = await createJiti(import.meta.url).import("../app/utils/projectForm.ts");

const list = [
  { PRO_ID: "PR0001", PRO_NAME_LA: "Project  Center", PRO_NAME_EN: "Project Center" },
  { PRO_ID: "PR0002", PRO_NAME_LA: "Leave", PRO_NAME_EN: "Leave Request" },
];

test("sameNameSystems finds a system with the same name, ignoring case and spaces", () => {
  assert.equal(f.sameNameSystems(list, " project center ", "", null).la.PRO_ID, "PR0001");
  assert.equal(f.sameNameSystems(list, "", "LEAVE REQUEST", null).en.PRO_ID, "PR0002");
  // the system being edited is not a clash with itself
  assert.equal(f.sameNameSystems(list, "Leave", "Leave Request", "PR0002").la, null);
  assert.deepEqual(f.sameNameSystems(list, "", "", null), { la: null, en: null });
});

test("isIconName accepts collection:icon only", () => {
  assert.ok(f.isIconName("gg:website"));
  assert.ok(f.isIconName("material-symbols:home-outline"));
  assert.ok(!f.isIconName("website"));
  assert.ok(!f.isIconName("a:b c"));
  assert.ok(!f.isIconName(null));
});

test("iconChoices puts the icons systems use first, most used first, no repeats", () => {
  assert.deepEqual(f.iconChoices(["a:x", "b:y", "b:y", null, "bad"], ["c:z", "a:x"]), ["b:y", "a:x", "c:z"]);
});

test("formChanged compares fields as text", () => {
  assert.ok(!f.formChanged({ a: "x", n: 1 }, { a: "x", n: "1" }));
  assert.ok(!f.formChanged({ a: null }, { a: "" }));
  assert.ok(f.formChanged({ a: "x" }, { a: "y" }));
  assert.ok(f.formChanged({ a: "x" }, { a: "x", b: "new" }));
});

test("copyRoles keeps names, codes and order, renumbers and keeps one default", () => {
  const roles = f.copyRoles([
    { ROLE_NAME_LA: "U", ROLE_NAME_EN: "User", ROLE_CODE: "USER", ROLE_ORDER: 5, IS_DEFAULT: 1 },
    { ROLE_NAME_LA: "A", ROLE_NAME_EN: null, ROLE_CODE: "ADMIN", ROLE_ORDER: 1, IS_DEFAULT: 0 },
    { ROLE_NAME_LA: "G", ROLE_NAME_EN: "Guest", ROLE_CODE: "GUEST", ROLE_ORDER: 9, IS_DEFAULT: 1 },
  ]);
  assert.deepEqual(roles, [
    { name_la: "A", name_en: "A", role_code: "ADMIN", order: 1, is_default: 0 },
    { name_la: "U", name_en: "User", role_code: "USER", order: 2, is_default: 1 },
    { name_la: "G", name_en: "Guest", role_code: "GUEST", order: 3, is_default: 0 },
  ]);
});
