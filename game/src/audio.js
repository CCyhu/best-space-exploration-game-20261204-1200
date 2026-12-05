// Synthesized sound effects only — no audio files, no network:
// a scan ping, a dock chime, a discovery arpeggio, a warning.
// Created lazily on the first user gesture; silent until then.
export function createAudio() {
  const audio = { ctx: null, muted: false, enabled: true };
  return audio;
}

function ensureContext(audio) {
  if (!audio.enabled || audio.muted) return null;
  try {
    if (!audio.ctx) audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.ctx.state === 'suspended') void audio.ctx.resume();
    return audio.ctx;
  } catch {
    audio.enabled = false;
    return null;
  }
}

function tone(audio, freq, startAt, dur, type, vol) {
  const ctx = ensureContext(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startAt);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + dur + 0.05);
}

export function playScan(audio) {
  tone(audio, 880, 0, 0.5, 'sine', 0.12);
  tone(audio, 1320, 0.08, 0.4, 'sine', 0.07);
}

export function playDock(audio) {
  tone(audio, 523, 0, 0.25, 'triangle', 0.12);
  tone(audio, 784, 0.09, 0.3, 'triangle', 0.1);
}

export function playDiscovery(audio) {
  [660, 830, 990, 1320].forEach((f, i) => tone(audio, f, i * 0.09, 0.35, 'sine', 0.1));
}

export function playWarning(audio) {
  tone(audio, 220, 0, 0.3, 'square', 0.05);
  tone(audio, 220, 0.35, 0.3, 'square', 0.05);
}

export function playComplete(audio) {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(audio, f, i * 0.12, 0.5, 'triangle', 0.1));
}
