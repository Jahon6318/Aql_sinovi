// Synthesized Web Audio sound effects (zero external audio files needed)

let ctx = null;
let enabled = true;

function getCtx() {
  if (!enabled) return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function setSoundEnabled(val) {
  enabled = Boolean(val);
}

function tone(freq, duration = 0.09, type = 'triangle', volume = 0.14, delay = 0, endFreq = null) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  tap() {
    tone(520, 0.045, 'sine', 0.08, 0, 380);
  },
  correct(combo = 1) {
    const boost = Math.min(combo, 10) * 28;
    tone(523 + boost, 0.09, 'triangle', 0.15, 0);
    tone(659 + boost, 0.13, 'triangle', 0.16, 0.065);
  },
  wrong() {
    tone(210, 0.12, 'sawtooth', 0.09, 0, 145);
    tone(165, 0.18, 'sawtooth', 0.08, 0.07, 110);
  },
  flash(idx = 0) {
    const notes = [440, 494, 523, 587, 659, 698, 784];
    tone(notes[idx % notes.length], 0.1, 'sine', 0.11, 0);
  },
  go() {
    tone(784, 0.12, 'triangle', 0.17, 0);
    tone(1047, 0.18, 'triangle', 0.17, 0.08);
  },
  tick() {
    tone(880, 0.035, 'square', 0.05, 0);
  },
  finish() {
    tone(523.25, 0.12, 'triangle', 0.15, 0);
    tone(659.25, 0.12, 'triangle', 0.15, 0.09);
    tone(783.99, 0.14, 'triangle', 0.16, 0.18);
    tone(1046.5, 0.28, 'triangle', 0.18, 0.28);
  },
  record() {
    tone(587.33, 0.1, 'triangle', 0.16, 0);
    tone(783.99, 0.1, 'triangle', 0.16, 0.08);
    tone(987.77, 0.12, 'triangle', 0.17, 0.16);
    tone(1174.66, 0.34, 'triangle', 0.19, 0.25);
  },
};
