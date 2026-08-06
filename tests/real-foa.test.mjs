import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const indexSource = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const mainSource = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const stylesSource = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

const sectionMatch = indexSource.match(/<section id="real_foa"[\s\S]*?<\/section>/);
const sectionSource = sectionMatch?.[0] || "";

test("real FOA section contains the requested provenance and eight ordered audio files", () => {
  assert.ok(sectionMatch, "Missing Real_foa section");
  assert.match(sectionSource, /Collected from YouTube; video ID: -3GumCmyAIk\./);

  const paths = [...sectionSource.matchAll(/data-foa-src="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(paths, [
    "./assets/audios/real_foa/-3GumCmyAIk.wav",
    "./assets/audios/real_foa/000004.wav",
    "./assets/audios/real_foa/000005.wav",
    "./assets/audios/real_foa/000006.wav",
    "./assets/audios/real_foa/000010.wav",
    "./assets/audios/real_foa/000013.wav",
    "./assets/audios/real_foa/000014.wav",
    "./assets/audios/real_foa/000021.wav",
  ]);
});

test("real FOA section uses captions without spectrograms", () => {
  const captions = [...sectionSource.matchAll(/<h3>([^<]+)<\/h3>/g)].map((match) => match[1]);
  assert.equal(captions[0], "Raw wav");
  assert.equal(captions.length, 8);
  assert.doesNotMatch(sectionSource, /spectrogram|<img/i);
});

test("real FOA navigation and two-column layout are present", () => {
  assert.match(mainSource, /realFoaLink\.textContent = "Real_foa"/);
  assert.match(stylesSource, /\.real-foa-grid\s*{[^}]*grid-template-columns:\s*repeat\(2,/s);
});
