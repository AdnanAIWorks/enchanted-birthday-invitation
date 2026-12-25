/**
 * Generates public/music/enchanted-waltz.wav — the template's royalty-free
 * music bed: a gentle 3/4 waltz in C major with music-box melody, soft pad,
 * oom-pah-pah accompaniment, glockenspiel sparkle, and a two-tap delay
 * ambience. Self-contained synthesis: no samples, no licensing questions.
 *
 * Run: node scripts/generate-music.mjs
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "public", "music", "enchanted-waltz.wav");

const SR = 44100;
const BPM = 100;
const BEAT = 60 / BPM; // 0.6s per beat
const BAR = 3 * BEAT; // 3/4 waltz
const SECTIONS = 2; // two passes (second is an octave sparkle)
const BARS_PER_SECTION = 8;
const TAIL = 3.0; // reverb tail after the last note
const DURATION = BARS_PER_SECTION * BAR * SECTIONS + TAIL;
const N = Math.ceil(SR * DURATION);

const L = new Float32Array(N);
const R = new Float32Array(N);

const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clampIdx = (i) => i >= 0 && i < N;

/** Add a note into both channels with per-channel gain. */
function addNote(freq, startSec, durBeats, { gain = 0.2, pan = 0.5, timbre = "box", tau = null } = {}) {
  const start = Math.floor(startSec * SR);
  const lifeSec = durBeats * BEAT + (tau ?? 1.2) * 3; // decay tail
  const len = Math.min(N - start, Math.ceil(lifeSec * SR));
  if (len <= 0) return;
  const attack = Math.min(len, Math.floor(0.003 * SR));
  const decayTau = tau ?? durBeats * BEAT * 1.1 + 0.4;

  // Timbre harmonic stacks (music box = inharmonic partials + long ring)
  const stacks = {
    box: [[1, 1], [2.005, 0.35], [3.01, 0.16], [4.16, 0.07]],
    soft: [[1, 1], [2, 0.25], [3, 0.06]],
    pad: [[1, 1], [2.002, 0.3]],
  };
  const stack = stacks[timbre] ?? stacks.box;

  const gl = gain * Math.sqrt(1 - pan);
  const gr = gain * Math.sqrt(pan);

  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (!clampIdx(idx)) break;
    const t = i / SR;
    const env = Math.min(1, t / (attack / SR)) * Math.exp(-t / decayTau);
    if (env < 1e-4) continue;
    let s = 0;
    for (const [mult, amp] of stack) {
      s += Math.sin(2 * Math.PI * freq * mult * t) * amp;
    }
    const v = s * env;
    L[idx] += v * gl;
    R[idx] += v * gr;
  }
}

/** Slow-swelling sustained pad chord (one bar). */
function addPad(midis, startSec, barDur, gain = 0.05) {
  const start = Math.floor(startSec * SR);
  const len = Math.min(N - start, Math.ceil(barDur * SR));
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (!clampIdx(idx)) break;
    const t = i / SR;
    const env = Math.pow(Math.sin((Math.PI * t) / barDur), 1.5);
    for (const m of midis) {
      const f = midiToFreq(m);
      const v =
        (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2 * t)) *
        env * gain;
      L[idx] += v * 0.5;
      R[idx] += v * 0.5;
    }
  }
}

// ── Composition ──────────────────────────────────────────────
// Chords: C | Am | F | G  (x2 per section)
const chordMidis = {
  C: [60, 64, 67],
  Am: [57, 60, 64],
  F: [53, 57, 60],
  G: [55, 59, 62],
};
const chordNames = ["C", "Am", "F", "G"];
const bassRoots = [48, 45, 41, 43]; // C3 A2 F2 G2
const pluckMidis = {
  C: [64, 67],
  Am: [60, 64],
  F: [57, 60],
  G: [59, 62],
};
// One 3-beat melody phrase per bar (MIDI, C4=60)
const melodyBars = [
  [64, 67, 72], // C
  [71, 69, 64], // Am
  [69, 72, 77], // F
  [74, 71, 67], // G
  [72, 76, 79], // C
  [76, 74, 69], // Am
  [77, 76, 72], // F
  [79, 74, 71], // G
];

for (let section = 0; section < SECTIONS; section++) {
  const sectionStart = section * BARS_PER_SECTION * BAR;
  const octave = section === 1 ? 12 : 0;
  for (let bar = 0; bar < BARS_PER_SECTION; bar++) {
    const t0 = sectionStart + bar * BAR;
    const cname = chordNames[bar % 4];

    // Music-box melody (quarter notes)
    for (let b = 0; b < 3; b++) {
      addNote(midiToFreq(melodyBars[bar][b] + octave), t0 + b * BEAT, 1, {
        gain: section === 1 ? 0.13 : 0.2,
        pan: 0.58,
        timbre: "box",
        tau: 0.9,
      });
    }
    // Soft octave doubling in section 2 for shimmer
    if (section === 1) {
      for (let b = 0; b < 3; b++) {
        addNote(midiToFreq(melodyBars[bar][b]), t0 + b * BEAT, 1, {
          gain: 0.05,
          pan: 0.4,
          timbre: "box",
          tau: 0.7,
        });
      }
    }
    // Waltz bass on beat 1
    addNote(midiToFreq(bassRoots[bar % 4]), t0, 1, {
      gain: 0.14,
      pan: 0.35,
      timbre: "soft",
      tau: 0.8,
    });
    // Gentle chord plucks on beats 2 & 3 (oom-pah-pah)
    for (const b of [1, 2]) {
      for (const m of pluckMidis[cname]) {
        addNote(midiToFreq(m), t0 + b * BEAT, 0.8, {
          gain: 0.045,
          pan: 0.62,
          timbre: "soft",
          tau: 0.35,
        });
      }
    }
    // Pad swell for the whole bar
    addPad(chordMidis[cname], t0, BAR, section === 1 ? 0.045 : 0.035);

    // Glockenspiel sparkle: high chord tones on the "and" of beats 1 and 3
    const sparkle = chordMidis[cname].map((m) => m + 24);
    addNote(midiToFreq(sparkle[0]), t0 + 1.5 * BEAT, 0.5, {
      gain: 0.05, pan: 0.75, timbre: "box", tau: 0.5,
    });
    addNote(midiToFreq(sparkle[2]), t0 + 2.5 * BEAT, 0.5, {
      gain: 0.04, pan: 0.28, timbre: "box", tau: 0.5,
    });
  }
  // Final resolving C in the last section
  if (section === SECTIONS - 1) {
    const tEnd = sectionStart + BARS_PER_SECTION * BAR;
    addNote(midiToFreq(72), tEnd, 2, { gain: 0.16, pan: 0.5, timbre: "box", tau: 1.6 });
    addNote(midiToFreq(60), tEnd, 2, { gain: 0.1, pan: 0.5, timbre: "soft", tau: 1.8 });
  }
}

// ── Ambience: two feedback comb delays (cheap, spacious) ────
function applyDelay(buf, delaySec, feedback, mix) {
  const d = Math.floor(delaySec * SR);
  for (let i = d; i < N; i++) {
    buf[i] += buf[i - d] * feedback;
  }
  return mix;
}
for (const ch of [L, R]) applyDelay(ch, 0.231, 0.28, 0);
for (const ch of [L, R]) applyDelay(ch, 0.367, 0.22, 0);

// Cross-feed a little R into L and vice versa for width
const wetL = new Float32Array(N);
const wetR = new Float32Array(N);
const d3 = Math.floor(0.301 * SR);
for (let i = d3; i < N; i++) {
  wetL[i] = R[i - d3] * 0.18;
  wetR[i] = L[i - d3] * 0.18;
}
for (let i = 0; i < N; i++) {
  L[i] += wetL[i];
  R[i] += wetR[i];
}

// ── Normalize, fade, write WAV ──────────────────────────────
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const norm = peak > 0 ? 0.82 / peak : 1;
const fadeIn = Math.floor(1.0 * SR);
const fadeOut = Math.floor(2.5 * SR);

const dataBytes = N * 2 * 2; // stereo 16-bit
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + dataBytes, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(2, 22); // stereo
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(dataBytes, 40);

const pcm = Buffer.alloc(dataBytes);
let o = 0;
for (let i = 0; i < N; i++) {
  let g = norm;
  if (i < fadeIn) g *= i / fadeIn;
  if (i > N - fadeOut) g *= (N - i) / fadeOut;
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), o);
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), o + 2);
  o += 4;
}
writeFileSync(OUT, Buffer.concat([header, pcm]));
console.log(`Wrote ${OUT} — ${(dataBytes / 1024 / 1024).toFixed(1)} MB, ${DURATION.toFixed(1)}s stereo`);