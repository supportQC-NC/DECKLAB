// src/utils/audio.js — boîte à outils Web Audio des DJ Tools (DEC-022).
// Tout le traitement est local au navigateur : aucun fichier n'est envoyé au serveur.

// Décode un File audio en AudioBuffer.
export const decodeAudioFile = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  try {
    return await ctx.decodeAudioData(arrayBuffer);
  } finally {
    ctx.close();
  }
};

// Pic absolu (0..1) sur tous les canaux.
export const getPeak = (buffer) => {
  let peak = 0;
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < data.length; i++) {
      const v = Math.abs(data[i]);
      if (v > peak) peak = v;
    }
  }
  return peak;
};

export const toDb = (linear) => (linear > 0 ? 20 * Math.log10(linear) : -Infinity);

// Encode un AudioBuffer (ou un extrait) en Blob WAV PCM 16 bits.
// options: { start, end } en secondes, { gain } multiplicateur linéaire.
export const audioBufferToWav = (buffer, { start = 0, end, gain = 1 } = {}) => {
  const sampleRate = buffer.sampleRate;
  const channels = buffer.numberOfChannels;
  const startFrame = Math.max(0, Math.floor(start * sampleRate));
  const endFrame = Math.min(
    buffer.length,
    end !== undefined ? Math.ceil(end * sampleRate) : buffer.length
  );
  const frameCount = Math.max(0, endFrame - startFrame);

  const bytesPerSample = 2;
  const blockAlign = channels * bytesPerSample;
  const dataSize = frameCount * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  const channelData = [];
  for (let c = 0; c < channels; c++) channelData.push(buffer.getChannelData(c));

  let offset = 44;
  for (let i = startFrame; i < endFrame; i++) {
    for (let c = 0; c < channels; c++) {
      const sample = Math.max(-1, Math.min(1, channelData[c][i] * gain));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
};

// Déclenche le téléchargement d'un Blob.
export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};

// Nom de fichier sans extension, assaini.
export const baseName = (filename) =>
  filename.replace(/\.[^.]+$/, "").replace(/[^\w\-àâäéèêëîïôöùûüç ]+/gi, "").trim() ||
  "audio";

// Dessine la waveform d'un AudioBuffer sur un canvas (mono mixdown).
export const drawWaveform = (canvas, buffer, { color = "#A24BFF" } = {}) => {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);

  const data = buffer.getChannelData(0);
  const step = Math.max(1, Math.floor(data.length / width));
  const mid = height / 2;

  ctx.fillStyle = color;
  for (let x = 0; x < width; x++) {
    let min = 1, max = -1;
    const base = x * step;
    for (let i = 0; i < step && base + i < data.length; i += 8) {
      const v = data[base + i];
      if (v < min) min = v;
      if (v > max) max = v;
    }
    const h = Math.max(1, (max - min) * mid);
    ctx.fillRect(x, mid - (max * mid), 1, h);
  }
};
