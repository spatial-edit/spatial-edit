export { SECTIONS, METHODS, AUDIO_ROOT } from "./config.js";

import { AUDIO_ROOT } from "./config.js";

export function getAudioPath(sectionId, sampleId, filename) {
  return `${AUDIO_ROOT}/${sectionId}/${sampleId}/${filename}`;
}

export function getMetadataPath(sectionId, sampleId) {
  return `${AUDIO_ROOT}/${sectionId}/${sampleId}/metadata.json`;
}
