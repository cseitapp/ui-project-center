import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { createJiti } from "jiti";

globalThis.defineNuxtPlugin = (setup) => setup;
let hooks;
const created = () => {};
globalThis.$fetch = { create: (options) => { hooks = options; return created; } };
const plugin = await createJiti(import.meta.url).import("../app/plugins/apiError.ts", { default: true });
let events;
const { provide } = plugin({
  $closeLoading: () => events.push("close"),
  $openAlert: (type, message) => events.push(message),
  $t: (key) => key,
  $router: { push: (path) => events.push(path) },
});
const respond = (status) => {
  events = [];
  hooks.onResponseError({ response: { status } });
  return events;
};

test("an ended session closes the loading overlay and goes to login", () => {
  assert.equal(provide.apiFetch, created);
  assert.deepEqual(respond(401), ["close", "sessionExpired", "/"]);
});

test("other failures close the overlay and stay on the page", () => {
  assert.deepEqual(respond(403), ["close", "noPermission"]);
  assert.deepEqual(respond(502), ["close", "serviceUnavailable"]);
  events = [];
  hooks.onRequestError({});
  assert.deepEqual(events, ["close", "serviceUnavailable"]);
});

// Nuxt compiles $fetch to an import, so a store that calls it directly skips the handling
// above. Only the login store does, because the login page shows its own errors.
test("stores call the API through $apiFetch", async () => {
  const dir = new URL("../app/stores/", import.meta.url);
  for (const file of await readdir(dir)) {
    if (file === "login.ts") continue;
    assert.doesNotMatch(await readFile(new URL(file, dir), "utf8"), /\$fetch\b/, file);
  }
});
