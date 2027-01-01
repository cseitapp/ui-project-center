import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const g = await createJiti(import.meta.url).import("../app/utils/guideline.ts");
const now = new Date(2027, 0, 1, 12, 0);

test("ftpDate reads Unix listings with a year or a time", () => {
  assert.equal(g.ftpDate("Mar 05 2025", now).text, "05/03/2025");
  assert.equal(g.ftpDate("Jan  1 09:30", now).text, "01/01/2027");
  // A time with no year that would land in the future is last year's
  assert.equal(g.ftpDate("Dec 20 10:23", now).text, "20/12/2026");
});

test("ftpDate reads DOS and ISO listings", () => {
  const dos = g.ftpDate("11-30-26 01:05PM", now);
  assert.equal(dos.text, "30/11/2026");
  assert.equal(new Date(dos.time).getHours(), 13);
  assert.equal(new Date(g.ftpDate("11-30-26 12:05AM", now).time).getHours(), 0);
  assert.equal(g.ftpDate("2026-07-04T08:00:00.000Z", now).text.slice(3), "07/2026");
});

test("ftpDate keeps text it cannot read and has no time for it", () => {
  assert.deepEqual(g.ftpDate("yesterday", now), { time: null, text: "yesterday" });
  assert.deepEqual(g.ftpDate("", now), { time: null, text: "" });
  assert.deepEqual(g.ftpDate(undefined, now), { time: null, text: "" });
  assert.equal(g.ftpDate("Foo 05 2025", now).time, null);
});

test("sortNewestFirst puts the newest first and unreadable dates last", () => {
  const files = [
    { name: "b.pdf", rawModifiedAt: "??" },
    { name: "old.pdf", rawModifiedAt: "Mar 05 2025" },
    { name: "a.pdf", rawModifiedAt: "" },
    { name: "new.pdf", rawModifiedAt: "Dec 20 10:23" },
  ];
  assert.deepEqual(g.sortNewestFirst(files, now).map((f) => f.name), ["new.pdf", "old.pdf", "a.pdf", "b.pdf"]);
  assert.equal(files[0].name, "b.pdf", "does not sort in place");
});

test("isPdf goes by extension, any case", () => {
  assert.equal(g.isPdf("Guide.PDF"), true);
  assert.equal(g.isPdf("guide.docx"), false);
});
