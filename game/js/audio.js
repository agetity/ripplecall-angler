// audio.js — WebAudio synth only: the three ripple-call notes, splashes,
// reel clicks and a small catch jingle. No audio files, mutable with M.

import { NOTE_FREQS } from "./ripple-call-engine.js";

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur = 0.22, type = "sine", gain = 0.16, when = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur = 0.25, gain = 0.12, freq = 900) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export function playNote(note, when = 0) {
  tone(NOTE_FREQS[note], 0.34, "triangle", 0.2, when);
  tone(NOTE_FREQS[note] * 2, 0.18, "sine", 0.05, when);
}

export function playCallPattern(call) {
  call.forEach((note, i) => playNote(note, i * 0.34));
}

export function playSplash(big = false) { noiseBurst(big ? 0.5 : 0.28, big ? 0.2 : 0.12, big ? 600 : 1000); }
export function playCast() { noiseBurst(0.18, 0.06, 1800); }
export function playBite() { tone(1180, 0.12, "square", 0.07); tone(1180, 0.12, "square", 0.07, 0.16); }
export function playReelClick() { tone(2400, 0.03, "square", 0.025); }
export function playScatter() { tone(220, 0.3, "sawtooth", 0.06); tone(174, 0.4, "sawtooth", 0.06, 0.14); }
export function playSnap() { noiseBurst(0.12, 0.22, 2600); tone(140, 0.4, "sawtooth", 0.08, 0.05); }
export function playCatch(legendary = false) {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, "triangle", 0.16, i * 0.11));
  if (legendary) [1318, 1568, 2093].forEach((f, i) => tone(f, 0.45, "sine", 0.14, 0.45 + i * 0.13));
  playSplash(true);
}
export function playCoin() { tone(1568, 0.1, "square", 0.05); tone(2093, 0.18, "square", 0.05, 0.07); }
export function playDayEnd(won) {
  const seq = won ? [392, 523, 659, 784] : [392, 349, 311, 262];
  seq.forEach((f, i) => tone(f, 0.4, "triangle", 0.14, i * 0.16));
}
