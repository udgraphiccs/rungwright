// audio.js — tiny forge sounds made with WebAudio oscillators. No audio
// files, no network: every clink and chime is synthesized on the spot.

let context = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

function tone(freq, start, length, type = 'sine', gainValue = 0.12) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length + 0.02);
}

export function soundRung(homeGained) {
  tone(392, 0, 0.12, 'triangle', 0.14);
  tone(homeGained > 0 ? 659 : 523, 0.07, 0.16, 'triangle', 0.12);
}

export function soundSwap() {
  tone(440, 0, 0.1, 'square', 0.05);
  tone(554, 0.08, 0.14, 'square', 0.05);
}

export function soundInvalid() {
  tone(140, 0, 0.18, 'sawtooth', 0.06);
  tone(110, 0.05, 0.2, 'sawtooth', 0.05);
}

export function soundHint() {
  tone(784, 0, 0.1, 'sine', 0.1);
  tone(988, 0.08, 0.16, 'sine', 0.09);
}

export function soundWin() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.1, 0.22, 'triangle', 0.13));
}

export function soundClick() {
  tone(660, 0, 0.05, 'sine', 0.05);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
