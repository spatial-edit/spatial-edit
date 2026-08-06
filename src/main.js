import { createAudioBufferFromWav } from "./audio-utils.js";
import { getCaption } from "./captions.js";
import { SECTIONS, METHODS, getAudioPath, getSpectrogramPath } from "./demo-data.js";

// FOA rendering: offline render 4ch FOA to stereo WAV blob
const FOA_FRONT_MATRIX = new Float32Array([
  1, 0, 0,
  0, 1, 0,
  0, 0, 1,
]);

// Cache rendered blobs so we don't re-render on replay
const foaBlobCache = new Map();

async function renderFoaToStereoBlob(path) {
  if (foaBlobCache.has(path)) return foaBlobCache.get(path);

  const response = await fetch(path);
  if (!response.ok) throw new Error(`Failed to load ${path}`);
  const arrayBuffer = await response.arrayBuffer();

  // Parse 4-channel WAV
  const AC = window.AudioContext || window.webkitAudioContext;
  const tempCtx = new AC();
  const foaBuffer = createAudioBufferFromWav(tempCtx, arrayBuffer);

  if (foaBuffer.numberOfChannels !== 4) {
    tempCtx.close();
    throw new Error("FOA files must be 4-channel.");
  }

  // Offline render via Omnitone
  const offlineCtx = new OfflineAudioContext(2, foaBuffer.length, foaBuffer.sampleRate);
  const renderer = window.Omnitone.createFOARenderer(offlineCtx);
  await renderer.initialize();
  renderer.setRotationMatrix3(FOA_FRONT_MATRIX);
  renderer.output.connect(offlineCtx.destination);

  const source = offlineCtx.createBufferSource();
  source.buffer = foaBuffer;
  source.connect(renderer.input);
  source.start();

  const renderedBuffer = await offlineCtx.startRendering();
  tempCtx.close();

  // Encode rendered stereo buffer to WAV blob
  const wavBlob = encodeWavBlob(renderedBuffer);
  const url = URL.createObjectURL(wavBlob);
  foaBlobCache.set(path, url);
  return url;
}

function encodeWavBlob(audioBuffer) {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const length = audioBuffer.length;
  const bytesPerSample = 2; // 16-bit
  const dataSize = length * numChannels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF header
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, "WAVE");

  // fmt chunk
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);

  // data chunk
  writeString(view, 36, "data");
  view.setUint32(40, dataSize, true);

  // Interleave channel data
  const channels = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(audioBuffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      let sample = channels[ch][i];
      sample = Math.max(-1, Math.min(1, sample));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: "audio/wav" });
}

function writeString(view, offset, str) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

// Mutual exclusion: only one audio plays at a time
function pauseOthers(except) {
  document.querySelectorAll("audio").forEach((audio) => {
    if (audio !== except) audio.pause();
  });
}

function createSpectrogramImage(path, label) {
  const img = document.createElement("img");
  img.className = "spectrogram-img";
  img.loading = "lazy";
  img.decoding = "async";
  img.src = path;
  img.alt = label;
  img.onerror = () => {
    img.remove();
  };
  return img;
}

function attachFoaRenderer(audio, path) {
  let loaded = false;
  let loading = false;

  audio.addEventListener("play", async () => {
    pauseOthers(audio);

    if (loaded) return;
    if (loading) {
      audio.pause();
      return;
    }

    // Pause the raw 4ch playback immediately, render to stereo, then play
    audio.pause();
    audio.currentTime = 0;
    loading = true;

    try {
      const blobUrl = await renderFoaToStereoBlob(path);
      audio.src = blobUrl;
      loaded = true;
      loading = false;
      await audio.play();
    } catch (err) {
      loading = false;
      console.error("FOA render failed:", err);
    }
  });
}

function createFoaAudio(path, label) {
  const audio = document.createElement("audio");
  audio.controls = true;
  audio.preload = "none";
  audio.src = path; // set src so browser shows playable controls
  audio.setAttribute("aria-label", label);
  attachFoaRenderer(audio, path);
  return audio;
}

function createFoaPlayer(path, spectrogramPath, label) {
  const cell = document.createElement("td");
  cell.className = "audio-cell";

  cell.appendChild(createSpectrogramImage(spectrogramPath, label));

  cell.appendChild(createFoaAudio(path, label));
  return cell;
}

function createStereoPlayer(path, spectrogramPath, label) {
  const cell = document.createElement("td");
  cell.className = "audio-cell";
  cell.appendChild(createSpectrogramImage(spectrogramPath, label));
  const audio = document.createElement("audio");
  audio.controls = true;
  audio.preload = "none";
  audio.src = path;
  audio.setAttribute("aria-label", label);
  audio.addEventListener("play", () => {
    pauseOthers(audio);
  });
  cell.appendChild(audio);
  return cell;
}

function renderNav() {
  const nav = document.getElementById("taskNav");
  nav.replaceChildren();
  SECTIONS.forEach((section) => {
    const link = document.createElement("a");
    link.className = "task-link";
    link.href = `#${section.id}`;
    link.textContent = section.title;
    nav.appendChild(link);
  });

  const realFoaLink = document.createElement("a");
  realFoaLink.className = "task-link";
  realFoaLink.href = "#real_foa";
  realFoaLink.textContent = "Real_foa";
  nav.appendChild(realFoaLink);
}

function initializeRealFoaPlayers() {
  document.querySelectorAll(".real-foa-audio[data-foa-src]").forEach((audio) => {
    const path = audio.dataset.foaSrc;
    audio.setAttribute("aria-label", audio.closest(".real-foa-card")?.querySelector("h3")?.textContent || "FOA audio");
    attachFoaRenderer(audio, path);
  });
}

function renderSections() {
  const root = document.getElementById("demoRoot");
  root.replaceChildren();

  SECTIONS.forEach((section) => {
    const sectionEl = document.createElement("section");
    sectionEl.className = "task-section";
    sectionEl.id = section.id;

    // Section header
    const header = document.createElement("div");
    header.className = "section-header";
    const title = document.createElement("h2");
    title.textContent = section.title;
    const summary = document.createElement("p");
    summary.className = "section-summary";
    summary.textContent = section.summary;
    header.appendChild(title);
    header.appendChild(summary);
    sectionEl.appendChild(header);

    // Table
    const table = document.createElement("table");
    table.className = "audio-table";

    // Table body
    const tbody = document.createElement("tbody");
    section.samples.forEach((sampleId) => {
      const captionRow = document.createElement("tr");
      captionRow.className = "sample-caption-row";

      // Caption cell
      const captionCell = document.createElement("td");
      captionCell.className = "caption-cell sample-caption-cell";
      captionCell.colSpan = METHODS.length;
      captionCell.textContent = sampleId;

      const caption = getCaption(section.id, sampleId);
      if (caption) {
        captionCell.textContent = caption;
        captionCell.title = caption;
      }
      captionRow.appendChild(captionCell);
      tbody.appendChild(captionRow);

      const methodRow = document.createElement("tr");
      methodRow.className = "sample-method-row";
      METHODS.forEach((method) => {
        const methodCell = document.createElement("td");
        methodCell.className = "method-label-cell";
        methodCell.textContent = method.label;
        methodRow.appendChild(methodCell);
      });
      tbody.appendChild(methodRow);

      const audioRow = document.createElement("tr");
      audioRow.className = "sample-audio-row";

      // Audio cells
      METHODS.forEach((method) => {
        const path = getAudioPath(section.id, sampleId, method.file);
        const spectrogramPath = getSpectrogramPath(section.id, sampleId, method.file);
        const spectrogramLabel = `${section.title} ${sampleId} ${method.label} spectrogram`;
        if (method.kind === "foa") {
          audioRow.appendChild(createFoaPlayer(path, spectrogramPath, spectrogramLabel));
        } else {
          audioRow.appendChild(createStereoPlayer(path, spectrogramPath, spectrogramLabel));
        }
      });

      tbody.appendChild(audioRow);
    });
    table.appendChild(tbody);
    sectionEl.appendChild(table);
    root.appendChild(sectionEl);
  });
}

renderNav();
renderSections();
initializeRealFoaPlayers();
