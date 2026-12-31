import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const f = await createJiti(import.meta.url).import("../app/utils/fileIcon.ts");

test("fileExt reads the last extension, lower case, none for dotfiles", () => {
  assert.equal(f.fileExt("Manual v1.4.PDF"), "pdf");
  assert.equal(f.fileExt("a.tar.gz"), "gz");
  assert.equal(f.fileExt("README"), "");
  assert.equal(f.fileExt(".env"), "");
});

test("fileIconOf picks by kind and falls back to a plain file", () => {
  assert.match(f.fileIconOf("x.pdf"), /pdf/);
  assert.match(f.fileIconOf("System design.docx"), /description/);
  assert.match(f.fileIconOf("schema.XLSX"), /table/);
  assert.equal(f.fileIconOf("noext"), f.FILE_ICON_DEFAULT);
  assert.equal(f.fileIconOf("odd.qqq"), f.FILE_ICON_DEFAULT);
});
