export { SECTIONS, METHODS, AUDIO_ROOT } from "./config.js";

import { AUDIO_ROOT } from "./config.js";

export function getAudioPath(sectionId, sampleId, filename) {
  return `${AUDIO_ROOT}/${sectionId}/${sampleId}/${filename}`;
}

export function getSpectrogramPath(sectionId, sampleId, filename) {
  return `./assets/spectrograms/${sectionId}/${sampleId}/${filename.replace(/\.wav$/i, ".png")}`;
}
