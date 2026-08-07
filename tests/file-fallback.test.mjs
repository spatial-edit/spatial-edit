import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const fallback = fs.readFileSync(new URL("../src/file-fallback.js", import.meta.url), "utf8");

test("direct file opening has a classic-script renderer before the module", () => {
  const fallbackIndex = html.indexOf('src="./src/file-fallback.js"');
  const moduleIndex = html.indexOf('type="module" src="./src/main.js"');
  assert.ok(fallbackIndex >= 0);
  assert.ok(moduleIndex > fallbackIndex);
  assert.match(fallback, /window\.location\.protocol !== "file:"/);
});

test("direct-file fallback contains every configured section and five methods", async () => {
  const { SECTIONS, METHODS } = await import("../src/config.js");
  SECTIONS.forEach(({ id, samples }) => {
    assert.match(fallback, new RegExp(`\\["${id}"`));
    samples.forEach((sample) => assert.match(fallback, new RegExp(`"${sample}"`)));
  });
  METHODS.forEach(({ file }) => assert.match(fallback, new RegExp(`"${file.replace(".", "\\.")}"`)));
});
