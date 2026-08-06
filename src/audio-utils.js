function readFourCc(view, offset) {
  return String.fromCharCode(
    view.getUint8(offset),
    view.getUint8(offset + 1),
    view.getUint8(offset + 2),
    view.getUint8(offset + 3),
  );
}

function toArrayBuffer(input) {
  if (input instanceof ArrayBuffer) {
    return input;
  }

  if (ArrayBuffer.isView(input)) {
    return input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength);
  }

  throw new TypeError("Expected an ArrayBuffer or typed array.");
}

export function parseWav(input) {
  const arrayBuffer = toArrayBuffer(input);
  const view = new DataView(arrayBuffer);

  if (view.byteLength < 44 || readFourCc(view, 0) !== "RIFF" || readFourCc(view, 8) !== "WAVE") {
    throw new Error("Expected a RIFF/WAVE file.");
  }

  let offset = 12;
  let fmt = null;
  let dataOffset = -1;
  let dataSize = 0;

  while (offset + 8 <= view.byteLength) {
    const chunkId = readFourCc(view, offset);
    const chunkSize = view.getUint32(offset + 4, true);
    const chunkDataOffset = offset + 8;

    if (chunkDataOffset + chunkSize > view.byteLength) {
      throw new Error("Invalid WAV chunk size.");
    }

    if (chunkId === "fmt ") {
      if (chunkSize < 16) {
        throw new Error("Invalid WAV fmt chunk.");
      }

      const audioFormat = view.getUint16(chunkDataOffset, true);
      let decodedFormat = audioFormat;

      if (audioFormat === 0xFFFE) {
        if (chunkSize < 40 || view.getUint16(chunkDataOffset + 16, true) < 22) {
          throw new Error("Invalid WAVE_FORMAT_EXTENSIBLE metadata.");
        }
        decodedFormat = view.getUint32(chunkDataOffset + 24, true);
      }

      fmt = {
        audioFormat,
        decodedFormat,
        channels: view.getUint16(chunkDataOffset + 2, true),
        sampleRate: view.getUint32(chunkDataOffset + 4, true),
        bitsPerSample: view.getUint16(chunkDataOffset + 14, true),
      };
    } else if (chunkId === "data") {
      dataOffset = chunkDataOffset;
      dataSize = chunkSize;
    }

    offset = chunkDataOffset + chunkSize + (chunkSize % 2);
  }

  if (!fmt) {
    throw new Error("Missing WAV fmt chunk.");
  }

  const isPcm16 = fmt.decodedFormat === 1 && fmt.bitsPerSample === 16;
  const isFloat32 = fmt.decodedFormat === 3 && fmt.bitsPerSample === 32;

  if (!isPcm16 && !isFloat32) {
    throw new Error("Only 16-bit PCM WAV and 32-bit float WAV files are supported.");
  }

  if (!fmt.channels || !fmt.sampleRate) {
    throw new Error("Invalid WAV format metadata.");
  }

  if (dataOffset < 0) {
    throw new Error("Missing WAV data chunk.");
  }

  const bytesPerSample = fmt.bitsPerSample / 8;
  const blockAlign = fmt.channels * bytesPerSample;

  if (dataSize % blockAlign !== 0) {
    throw new Error("WAV data size is not aligned with its channel count.");
  }

  const length = dataSize / blockAlign;
  const channelData = Array.from({ length: fmt.channels }, () => new Float32Array(length));

  for (let frame = 0; frame < length; frame += 1) {
    for (let channel = 0; channel < fmt.channels; channel += 1) {
      const sampleOffset = dataOffset + (frame * fmt.channels + channel) * bytesPerSample;
      channelData[channel][frame] = isPcm16
        ? view.getInt16(sampleOffset, true) / 32768
        : view.getFloat32(sampleOffset, true);
    }
  }

  return {
    channels: fmt.channels,
    sampleRate: fmt.sampleRate,
    bitsPerSample: fmt.bitsPerSample,
    audioFormat: fmt.decodedFormat,
    length,
    duration: length / fmt.sampleRate,
    channelData,
  };
}

// Backward-compatible export for existing callers and tests.
export function parsePcm16Wav(input) {
  return parseWav(input);
}

export function createAudioBufferFromWav(audioContext, input) {
  const parsed = parseWav(input);
  const audioBuffer = audioContext.createBuffer(
    parsed.channels,
    parsed.length,
    parsed.sampleRate,
  );

  parsed.channelData.forEach((data, index) => {
    if (typeof audioBuffer.copyToChannel === "function") {
      audioBuffer.copyToChannel(data, index);
    } else {
      audioBuffer.getChannelData(index).set(data);
    }
  });

  return audioBuffer;
}
