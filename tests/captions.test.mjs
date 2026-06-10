import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { CAPTIONS, getCaption } from "../src/captions.js";
import { SECTIONS } from "../src/config.js";

test("each configured sample has a static caption", () => {
  for (const section of SECTIONS) {
    assert.ok(CAPTIONS[section.id], `Missing caption section: ${section.id}`);

    for (const sampleId of section.samples) {
      const caption = getCaption(section.id, sampleId);
      assert.equal(typeof caption, "string", `Missing caption: ${section.id}/${sampleId}`);
      assert.ok(caption.length > 0, `Empty caption: ${section.id}/${sampleId}`);
    }
  }
});

test("main script does not fetch metadata for captions", () => {
  const mainSource = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");

  assert.doesNotMatch(mainSource, /getMetadataPath/);
  assert.doesNotMatch(mainSource, /metadata\.json/);
});
