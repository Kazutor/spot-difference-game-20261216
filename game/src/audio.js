// audio.js — synthesized WebAudio sound effects, no audio files.
// A soft chime on each find, a low thud on a miss, a harp arpeggio on a
// scene clear, and a little fanfare when the charts finally agree.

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

function tone(freq, at, dur, type, gain) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}

// Each find rings a note of a rising pentatonic scale, so a streak sings.
const FIND_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
export function playFind(streak) {
  const note = FIND_SCALE[Math.min(streak, FIND_SCALE.length - 1)];
  tone(note, 0, 0.35, "sine", 0.16);
  tone(note * 2, 0.02, 0.22, "sine", 0.05);
}

export function playMiss() {
  tone(146.83, 0, 0.22, "triangle", 0.14);
  tone(110.0, 0.05, 0.26, "triangle", 0.1);
}

export function playHint() {
  tone(1318.5, 0, 0.3, "sine", 0.08);
  tone(1760.0, 0.12, 0.34, "sine", 0.06);
}

export function playSceneClear() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
    tone(f, i * 0.09, 0.5, "sine", 0.13));
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
    tone(f, i * 0.13, 0.65, "sine", 0.14));
}

export function playLose() {
  [392.0, 329.63, 261.63].forEach((f, i) =>
    tone(f, i * 0.18, 0.55, "triangle", 0.12));
}

export function playClick() {
  tone(880.0, 0, 0.08, "sine", 0.06);
}
