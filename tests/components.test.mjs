import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import test from "node:test";

// Nuxt builds even when a template names a component that does not exist; the page then
// renders nothing there. Check every custom tag against app/components.
const app = new URL("../app/", import.meta.url).pathname;

const walk = async (dir) =>
  (await readdir(dir, { recursive: true })).map((f) => join(dir, f));

// components/file/file-item.vue is <file-item>: Nuxt drops a folder name the file repeats
const tagOf = (file) => {
  const parts = relative(join(app, "components"), file).replace(/\.vue$/, "").split(sep);
  const name = parts.pop();
  const prefix = parts.join("-");
  return prefix && !name.startsWith(prefix + "-") ? `${prefix}-${name}` : name;
};

test("every component tag in a template has a component", async () => {
  const files = await walk(app);
  const known = new Set(files.filter((f) => f.includes(`${sep}components${sep}`) && f.endsWith(".vue")).map(tagOf));
  for (const file of files.filter((f) => f.endsWith(".vue"))) {
    const template = (await readFile(file, "utf8")).split("<script")[0];
    for (const [, tag] of template.matchAll(/<([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\b/g)) {
      if (/^(v|nuxt|client)-/.test(tag)) continue;
      assert.ok(known.has(tag), `${relative(app, file)}: <${tag}> has no component`);
    }
  }
});
