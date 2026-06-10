import assert from "node:assert/strict";
import test from "node:test";

import { AUDIO_ROOT, METHODS, SECTIONS, getAudioPath, getSpectrogramPath } from "../src/demo-data.js";

const expectedSections = [
  "add",
  "remove",
  "extract",
  "angle_change",
  "distance_change",
  "room_change",
  "angle_motion",
  "distance_motion",
  "multi",
];

test("demo data includes all displayed editing sections", () => {
  assert.deepEqual(SECTIONS.map((section) => section.id), expectedSections);
});

test("method definitions expose FOA source and ours plus stereo baselines", () => {
  assert.deepEqual(METHODS.map((method) => method.id), ["origin", "sdedit", "audioeditor", "smartdj", "ours"]);
  assert.deepEqual(METHODS.filter((method) => method.kind === "foa").map((method) => method.id), ["origin", "ours"]);
  assert.deepEqual(METHODS.filter((method) => method.kind === "stereo").map((method) => method.id), [
    "sdedit",
    "audioeditor",
    "smartdj",
  ]);
});

test("audio and spectrogram helpers follow the asset tree", () => {
  assert.equal(AUDIO_ROOT, "./assets/audios");

  for (const section of SECTIONS) {
    assert.ok(section.title);
    assert.ok(section.summary);
    assert.ok(section.samples.length > 0);

    for (const sampleId of section.samples) {
      for (const method of METHODS) {
        assert.equal(
          getAudioPath(section.id, sampleId, method.file),
          `${AUDIO_ROOT}/${section.id}/${sampleId}/${method.file}`,
        );
        assert.equal(
          getSpectrogramPath(section.id, sampleId, method.file),
          `./assets/spectrograms/${section.id}/${sampleId}/${method.file.replace(/\.wav$/i, ".png")}`,
        );
      }
    }
  }
});
