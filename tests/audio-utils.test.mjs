import assert from "node:assert/strict";
import test from "node:test";

import { parsePcm16Wav, parseWav } from "../src/audio-utils.js";

function makeWav({ channels, sampleRate, frames }) {
  const bytesPerSample = 2;
  const dataSize = frames.length * channels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  let offset = 0;

  function writeAscii(value) {
    for (let i = 0; i < value.length; i += 1) {
      view.setUint8(offset + i, value.charCodeAt(i));
    }
    offset += value.length;
  }

  writeAscii("RIFF");
  view.setUint32(offset, 36 + dataSize, true); offset += 4;
  writeAscii("WAVE");
  writeAscii("fmt ");
  view.setUint32(offset, 16, true); offset += 4;
  view.setUint16(offset, 1, true); offset += 2;
  view.setUint16(offset, channels, true); offset += 2;
  view.setUint32(offset, sampleRate, true); offset += 4;
  view.setUint32(offset, sampleRate * channels * bytesPerSample, true); offset += 4;
  view.setUint16(offset, channels * bytesPerSample, true); offset += 2;
  view.setUint16(offset, 16, true); offset += 2;
  writeAscii("data");
  view.setUint32(offset, dataSize, true); offset += 4;

  for (const frame of frames) {
    for (const sample of frame) {
      view.setInt16(offset, sample, true);
      offset += 2;
    }
  }

  return buffer;
}

function makeFloat32ExtensibleWav({ channels, sampleRate, frames }) {
  const bytesPerSample = 4;
  const dataSize = frames.length * channels * bytesPerSample;
  const buffer = new ArrayBuffer(68 + dataSize);
  const view = new DataView(buffer);
  let offset = 0;

  function writeAscii(value) {
    for (let i = 0; i < value.length; i += 1) {
      view.setUint8(offset + i, value.charCodeAt(i));
    }
    offset += value.length;
  }

  writeAscii("RIFF");
  view.setUint32(offset, 60 + dataSize, true); offset += 4;
  writeAscii("WAVE");
  writeAscii("fmt ");
  view.setUint32(offset, 40, true); offset += 4;
  view.setUint16(offset, 0xFFFE, true); offset += 2;
  view.setUint16(offset, channels, true); offset += 2;
  view.setUint32(offset, sampleRate, true); offset += 4;
  view.setUint32(offset, sampleRate * channels * bytesPerSample, true); offset += 4;
  view.setUint16(offset, channels * bytesPerSample, true); offset += 2;
  view.setUint16(offset, 32, true); offset += 2;
  view.setUint16(offset, 22, true); offset += 2;
  view.setUint16(offset, 32, true); offset += 2;
  view.setUint32(offset, 0x107, true); offset += 4;
  view.setUint32(offset, 3, true); offset += 4;
  offset += 12;
  writeAscii("data");
  view.setUint32(offset, dataSize, true); offset += 4;

  for (const frame of frames) {
    for (const sample of frame) {
      view.setFloat32(offset, sample, true);
      offset += 4;
    }
  }

  return buffer;
}

test("parsePcm16Wav separates a 4-channel FOA wav into normalized channel data", () => {
  const wav = makeWav({
    channels: 4,
    sampleRate: 48000,
    frames: [
      [32767, 0, -32768, 16384],
      [-16384, 8192, 4096, -4096],
    ],
  });

  const parsed = parsePcm16Wav(wav);

  assert.equal(parsed.channels, 4);
  assert.equal(parsed.sampleRate, 48000);
  assert.equal(parsed.length, 2);
  assert.equal(parsed.channelData.length, 4);
  assert.deepEqual(Array.from(parsed.channelData[0]), [32767 / 32768, -0.5]);
  assert.deepEqual(Array.from(parsed.channelData[1]), [0, 0.25]);
  assert.deepEqual(Array.from(parsed.channelData[2]), [-1, 0.125]);
  assert.deepEqual(Array.from(parsed.channelData[3]), [0.5, -0.125]);
});

test("parsePcm16Wav rejects non-PCM wav files", () => {
  const wav = makeWav({
    channels: 4,
    sampleRate: 48000,
    frames: [[0, 0, 0, 0]],
  });
  const view = new DataView(wav);
  view.setUint16(20, 3, true);

  assert.throws(() => parsePcm16Wav(wav), /PCM WAV/);
});

test("parseWav supports 32-bit float WAVE_FORMAT_EXTENSIBLE FOA files", () => {
  const wav = makeFloat32ExtensibleWav({
    channels: 4,
    sampleRate: 48000,
    frames: [
      [0.25, -0.5, 0.75, -1],
      [1, -0.25, 0.5, 0],
    ],
  });

  const parsed = parseWav(wav);

  assert.equal(parsed.channels, 4);
  assert.equal(parsed.sampleRate, 48000);
  assert.equal(parsed.bitsPerSample, 32);
  assert.equal(parsed.audioFormat, 3);
  assert.deepEqual(Array.from(parsed.channelData[0]), [0.25, 1]);
  assert.deepEqual(Array.from(parsed.channelData[1]), [-0.5, -0.25]);
  assert.deepEqual(Array.from(parsed.channelData[2]), [0.75, 0.5]);
  assert.deepEqual(Array.from(parsed.channelData[3]), [-1, 0]);
});
