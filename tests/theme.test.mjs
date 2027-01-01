import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createJiti } from "jiti";

const { THEME_COLORS, THEME_DARK_COLORS } = await createJiti(import.meta.url).import("../app/constants/theme.ts");
const tokens = await readFile(new URL("../app/assets/css/tokens.css", import.meta.url), "utf8");
const la = JSON.parse(await readFile(new URL("../app/locales/la.json", import.meta.url), "utf8"));
const en = JSON.parse(await readFile(new URL("../app/locales/en.json", import.meta.url), "utf8"));

test("theme colors in tokens.css match the Vuetify theme", () => {
  const vars = [...tokens.split(':root[data-theme="dark"]')[0].matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)];
  assert.ok(vars.length > 0);
  for (const [, name, value] of vars) {
    if (name in THEME_COLORS) assert.equal(value.toLowerCase(), THEME_COLORS[name].toLowerCase(), name);
  }
});

test("dark colors in tokens.css match the Vuetify dark theme", () => {
  const block = tokens.split(':root[data-theme="dark"]')[1];
  assert.ok(block, "tokens.css has a dark block");
  const vars = [...block.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)];
  let checked = 0;
  for (const [, name, value] of vars) {
    if (name in THEME_DARK_COLORS) {
      assert.equal(value.toLowerCase(), THEME_DARK_COLORS[name].toLowerCase(), name);
      checked++;
    }
  }
  assert.ok(checked >= 4, "the shared dark colors are checked");
});

test("every light color token has a dark value", () => {
  const [light, dark] = tokens.split(':root[data-theme="dark"]');
  const names = (css) => new Set([...css.matchAll(/(--color-[a-z-]+):/g)].map((x) => x[1]));
  const missing = [...names(light)].filter((n) => !names(dark).has(n));
  assert.deepEqual(missing, []);
});

test("both languages have the same keys", () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(la).sort());
});

// Text shown to the user belongs in app/locales; only menu data that carries both
// languages itself (MENU_NAME_LA) may hold Lao text in code
test("no Lao text is written in the code", async () => {
  const { readdir } = await import("node:fs/promises");
  const app = new URL("../app/", import.meta.url);
  for (const file of await readdir(app, { recursive: true })) {
    if (!/\.(vue|ts)$/.test(file)) continue;
    const text = await readFile(new URL(file, app), "utf8");
    for (const line of text.split("\n")) {
      if (/[\u0E80-\u0EFF]/.test(line)) assert.match(line, /MENU_NAME_LA:/, `${file}: ${line.trim()}`);
    }
  }
});
