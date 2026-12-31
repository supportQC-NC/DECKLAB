// desktop/renderer/analysis.js — BPM & clé Camelot en local (DEC-093).
// Adaptation autonome de frontend/src/utils/analysis.js (DEC-033) : mêmes
// algorithmes (pics d'énergie filtrés passe-bas + histogramme d'intervalles ;
// chromagramme FFT corrélé aux profils de Krumhansl-Schmuckler). Tout tourne
// dans le renderer via Web Audio — aucun envoi réseau.

const monoMiddle = (buffer, maxSeconds) => {
  const sr = buffer.sampleRate;
  const want = Math.min(buffer.length, Math.floor(maxSeconds * sr));
  const start = Math.max(0, Math.floor((buffer.length - want) / 2));
  const out = new Float32Array(want);
  const chans = [];
  for (let c = 0; c < buffer.numberOfChannels; c++) chans.push(buffer.getChannelData(c));
  for (let i = 0; i < want; i++) {
    let v = 0;
    for (let c = 0; c < chans.length; c++) v += chans[c][start + i];
    out[i] = v / chans.length;
  }
  return { data: out, sampleRate: sr };
};

export const detectBpm = async (buffer) => {
  const ctx = new OfflineAudioContext(1, buffer.length, buffer.sampleRate);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 150;
  lowpass.Q.value = 1;
  src.connect(lowpass);
  lowpass.connect(ctx.destination);
  src.start();
  const filtered = await ctx.startRendering();

  const { data, sampleRate: sr } = monoMiddle(filtered, 60);
  let max = 0;
  for (let i = 0; i < data.length; i++) {
    const v = Math.abs(data[i]);
    if (v > max) max = v;
  }
  if (max === 0) return null;

  const minGap = Math.floor(sr * 0.25);
  let peaks = [];
  for (let thr = 0.9; thr >= 0.3 && peaks.length < 60; thr -= 0.05) {
    peaks = [];
    let i = 0;
    while (i < data.length) {
      if (Math.abs(data[i]) > thr * max) {
        peaks.push(i);
        i += minGap;
      } else {
        i++;
      }
    }
  }
  if (peaks.length < 8) return null;

  const counts = new Map();
  let total = 0;
  for (let i = 0; i < peaks.length; i++) {
    for (let j = i + 1; j < Math.min(peaks.length, i + 10); j++) {
      const seconds = (peaks[j] - peaks[i]) / sr;
      if (seconds <= 0) continue;
      let tempo = 60 / seconds;
      while (tempo < 85) tempo *= 2;
      while (tempo > 170) tempo /= 2;
      const rounded = Math.round(tempo);
      counts.set(rounded, (counts.get(rounded) || 0) + 1);
      total++;
    }
  }
  const grouped = [...counts.entries()]
    .map(([bpm, count]) => ({
      bpm,
      count: count + (counts.get(bpm - 1) || 0) / 2 + (counts.get(bpm + 1) || 0) / 2,
    }))
    .sort((a, b) => b.count - a.count);
  if (!grouped.length) return null;
  return {
    bpm: grouped[0].bpm,
    confidence: Math.min(1, grouped[0].count / Math.max(1, total * 0.25)),
  };
};

// ===== FFT radix-2 en place =====
const fftInPlace = (re, im) => {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wRe = Math.cos(ang);
    const wIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let curRe = 1;
      let curIm = 0;
      for (let k = 0; k < len / 2; k++) {
        const uRe = re[i + k];
        const uIm = im[i + k];
        const vRe = re[i + k + len / 2] * curRe - im[i + k + len / 2] * curIm;
        const vIm = re[i + k + len / 2] * curIm + im[i + k + len / 2] * curRe;
        re[i + k] = uRe + vRe;
        im[i + k] = uIm + vIm;
        re[i + k + len / 2] = uRe - vRe;
        im[i + k + len / 2] = uIm - vIm;
        const nextRe = curRe * wRe - curIm * wIm;
        curIm = curRe * wIm + curIm * wRe;
        curRe = nextRe;
      }
    }
  }
};

const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const CAMELOT_MAJOR = ["8B", "3B", "10B", "5B", "12B", "7B", "2B", "9B", "4B", "11B", "6B", "1B"];
const CAMELOT_MINOR = ["5A", "12A", "7A", "2A", "9A", "4A", "11A", "6A", "1A", "8A", "3A", "10A"];

const pearson = (a, b) => {
  const n = a.length;
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < n; i++) {
    ma += a[i];
    mb += b[i];
  }
  ma /= n;
  mb /= n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const xa = a[i] - ma;
    const xb = b[i] - mb;
    num += xa * xb;
    da += xa * xa;
    db += xb * xb;
  }
  return da && db ? num / Math.sqrt(da * db) : 0;
};

export const detectKey = (buffer) => {
  const { data: full, sampleRate: sr } = monoMiddle(buffer, 60);
  const factor = 4;
  const sr2 = sr / factor;
  const mono = new Float32Array(Math.floor(full.length / factor));
  for (let i = 0; i < mono.length; i++) {
    const base = i * factor;
    mono[i] = (full[base] + full[base + 1] + full[base + 2] + full[base + 3]) / 4;
  }

  const N = 8192;
  const hop = 4096;
  if (mono.length < N) return null;

  const hann = new Float32Array(N);
  for (let i = 0; i < N; i++) hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));

  const chroma = new Float64Array(12);
  const re = new Float32Array(N);
  const im = new Float32Array(N);
  for (let start = 0; start + N <= mono.length; start += hop) {
    for (let i = 0; i < N; i++) {
      re[i] = mono[start + i] * hann[i];
      im[i] = 0;
    }
    fftInPlace(re, im);
    for (let k = 1; k < N / 2; k++) {
      const freq = (k * sr2) / N;
      if (freq < 55 || freq > 1760) continue;
      const mag = Math.sqrt(re[k] * re[k] + im[k] * im[k]);
      const midi = Math.round(69 + 12 * Math.log2(freq / 440));
      chroma[((midi % 12) + 12) % 12] += mag;
    }
  }

  const scores = [];
  for (let tonic = 0; tonic < 12; tonic++) {
    const rotated = new Float64Array(12);
    for (let i = 0; i < 12; i++) rotated[i] = chroma[(i + tonic) % 12];
    scores.push({ tonic, mode: "major", score: pearson(rotated, MAJOR_PROFILE) });
    scores.push({ tonic, mode: "minor", score: pearson(rotated, MINOR_PROFILE) });
  }
  scores.sort((a, b) => b.score - a.score);
  const best = scores[0];
  return {
    camelot: best.mode === "major" ? CAMELOT_MAJOR[best.tonic] : CAMELOT_MINOR[best.tonic],
    score: best.score,
  };
};

/** Décode des octets audio → AudioBuffer (Web Audio du renderer). */
export const decodeAudio = async (bytes) => {
  const ctx = new AudioContext();
  try {
    return await ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  } finally {
    ctx.close();
  }
};
