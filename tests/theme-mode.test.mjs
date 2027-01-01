import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const m = await createJiti(import.meta.url).import("../app/utils/themeMode.ts");
const store = (v) => ({ getItem: (k) => (k == m.THEME_MODE_KEY ? v : null) });

test("readThemeMode falls back to the device for missing or unknown values", () => {
  assert.equal(m.readThemeMode(store(null)), "system");
  assert.equal(m.readThemeMode(store("purple")), "system");
  assert.equal(m.readThemeMode(store("dark")), "dark");
  assert.equal(m.readThemeMode(store("light")), "light");
});

test("isDarkMode: a fixed choice wins, system follows the device", () => {
  assert.equal(m.isDarkMode("dark", false), true);
  assert.equal(m.isDarkMode("light", true), false);
  assert.equal(m.isDarkMode("system", true), true);
  assert.equal(m.isDarkMode("system", false), false);
});
