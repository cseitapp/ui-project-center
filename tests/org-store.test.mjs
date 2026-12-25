import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

globalThis.useNuxtApp = () => ({});
globalThis.defineStore = (_name, options) => () => options.actions;
const { useOrgStore } = await createJiti(import.meta.url).import("../app/stores/org.ts");

const insert = async (codes) => {
  const sent = [];
  const store = {
    ...useOrgStore(),
    acInsertOrgManagement: async (body) => {
      sent.push(body);
      assert.ok(sent.length <= codes.length, "sent more than once");
      return { ERROR_CODE: codes[body] };
    },
  };
  const result = await store.acInsertOrgManagementList(codes.map((_, i) => i));
  return { sent, code: result.ERROR_CODE };
};

test("inserting several items sends each once", async () => {
  assert.deepEqual(await insert(["00", "00", "00"]), { sent: [0, 1, 2], code: "00" });
});

test("inserting several items stops at the first error", async () => {
  assert.deepEqual(await insert(["00", "01", "00"]), { sent: [0, 1], code: "01" });
  assert.deepEqual(await insert(["99"]), { sent: [0], code: "99" });
});
