/**
 * ===== CONFIGURATION FILE =====
 *
 * To extend this demo, edit the two arrays below:
 *
 * 1. Add a new METHOD (baseline):
 *    Append to METHODS array. Each entry needs:
 *      - id: unique identifier
 *      - label: display name in table header
 *      - file: filename inside the sample folder (e.g. "newmethod.wav")
 *      - kind: "foa" (4-channel, rendered to stereo via Omnitone) or "stereo" (direct playback)
 *
 * 2. Add a new SECTION (task category, e.g. "multi-step"):
 *    Append to SECTIONS array. Each entry needs:
 *      - id: folder name under assets/audios/ (must match)
 *      - title: display name
 *      - summary: one-line description
 *      - samples: array of sample folder names (e.g. ["00001234", "00005678"])
 *
 * File structure expected:
 *    assets/audios/{section.id}/{sampleId}/{method.file}
 *    assets/audios/{section.id}/{sampleId}/metadata.json  (optional, for captions)
 */

// Root path to audio assets (relative to index.html)
export const AUDIO_ROOT = "./assets/audios";

// ----- METHODS (columns in the table) -----
// Order here = display order left-to-right
export const METHODS = [
  { id: "origin",      label: "Source",      file: "origin.wav",      kind: "foa" },
  { id: "sdedit",      label: "SDEdit",      file: "sdedit.wav",      kind: "stereo" },
  { id: "audioeditor", label: "AudioEditor",  file: "audioeditor.wav", kind: "stereo" },
  { id: "smartdj",     label: "SmartDJ",     file: "smartdj.wav",     kind: "stereo" },
  { id: "ours",        label: "Ours",        file: "ours.wav",        kind: "foa" },
];

// ----- SECTIONS (task categories) -----
// Order here = display order top-to-bottom
export const SECTIONS = [
  {
    id: "add",
    title: "Add",
    summary: "Insert a new sound while preserving the rest of the scene.",
    samples: ["00001948", "00002084", "00005700", "00006080"],
  },
  {
    id: "remove",
    title: "Remove",
    summary: "Remove the specified sound event from the spatial mixture.",
    samples: ["00005163", "00005227", "00012600", "00014933"],
  },
  {
    id: "extract",
    title: "Extract",
    summary: "Keep the requested source and remove unrelated events.",
    samples: ["00005073", "00009100", "00014169", "00026159"],
  },
  {
    id: "angle_change",
    title: "Angle Change",
    summary: "Change the angular position of a specified sound event.",
    samples: ["00003552", "00004418", "00004656", "00006354"],
  },
  {
    id: "distance_change",
    title: "Distance Change",
    summary: "Change the distance position of a specified sound event.",
    samples: ["00000144", "00000964", "00003315", "00003842"],
  },
  {
    id: "room_change",
    title: "Room Change",
    summary: "Transfer the acoustic room character for the edited sound field.",
    samples: ["00009704", "00015514", "00016354"],
  },
  {
    id: "angle_motion",
    title: "Angle Motion",
    summary: "Move a specified sound event dynamically.",
    samples: ["00013774", "00015392", "00021964", "00028953"],
  },
  {
    id: "distance_motion",
    title: "Distance Motion",
    summary: "Edit motion toward or away from the listener dynamically.",
    samples: ["00000360", "00006987", "00009671"],
  },
  {
    id: "multi_task",
    title: "Multi task",
    summary: "Perform multiple tasks at once.",
    samples: ["00034713op3", "00031229op3", "00020065", "00009244op4", "00005344"],
  },
];
