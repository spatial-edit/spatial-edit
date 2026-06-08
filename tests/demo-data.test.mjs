import assert from "node:assert/strict";
import test from "node:test";

import { DEMO_SECTIONS, METHOD_ORDER } from "../src/demo-data.js";

const expectedSections = [
  "add",
  "remove",
  "extract",
  "angle-change",
  "distance-change",
  "room-change",
  "angle-motion",
  "distance-motion",
];

test("demo data includes all requested editing sections", () => {
  assert.deepEqual(DEMO_SECTIONS.map((section) => section.id), expectedSections);
});

test("every sample exposes FOA ground truth and ours plus stereo baselines", () => {
  const methods = METHOD_ORDER.map((method) => method.id);
  assert.deepEqual(methods, ["gt", "ours", "zeta", "audioeditor", "sdedit", "smartdj"]);

  for (const section of DEMO_SECTIONS) {
    assert.ok(section.title);
    assert.equal(section.samples.length, 3);

    section.samples.forEach((sample, index) => {
      const expectedId = `sample-${String(index + 1).padStart(2, "0")}`;
      assert.equal(sample.id, expectedId);
      assert.equal(sample.outputs.gt.path, `./assets/audio/${section.id}/${expectedId}/gt_foa.wav`);
      assert.equal(sample.outputs.gt.kind, "foa");
      assert.equal(sample.outputs.ours.kind, "foa");

      for (const baseline of ["zeta", "audioeditor", "sdedit", "smartdj"]) {
        assert.equal(sample.outputs[baseline].kind, "stereo");
      }
    });
  }
});
