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

export function parsePcm16Wav(input) {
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
      fmt = {
        audioFormat: view.getUint16(chunkDataOffset, true),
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

  if (fmt.audioFormat !== 1 || fmt.bitsPerSample !== 16) {
    throw new Error("Only 16-bit PCM WAV files are supported.");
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
      channelData[channel][frame] = view.getInt16(sampleOffset, true) / 32768;
    }
  }

  return {
    channels: fmt.channels,
    sampleRate: fmt.sampleRate,
    bitsPerSample: fmt.bitsPerSample,
    length,
    duration: length / fmt.sampleRate,
    channelData,
  };
}

export function createAudioBufferFromWav(audioContext, input) {
  const parsed = parsePcm16Wav(input);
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
