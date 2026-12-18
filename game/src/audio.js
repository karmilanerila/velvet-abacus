// audio.js — tiny WebAudio bead clicks and bell tones, synthesized, no files, no network.
let ctx = null;
function ensureContext() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gainValue, delay) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, ac.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + delay + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + delay);
  osc.stop(ac.currentTime + delay + dur + 0.02);
}
export function playCardSound(suit, muted) {
  if (muted) return;
  const base = { coin: 880, key: 660, bell: 520, wave: 392 }[suit] || 440;
  tone(base, 0.16, 'triangle', 0.12, 0);
  tone(base * 1.5, 0.22, 'sine', 0.08, 0.07);
}
export function playHitSound(big, muted) {
  if (muted) return;
  tone(big ? 140 : 200, 0.25, 'sawtooth', 0.06, 0);
}
export function playFanfare(won, muted) {
  if (muted) return;
  const notes = won ? [523, 659, 784, 1046] : [392, 330, 262, 196];
  notes.forEach((n, i) => tone(n, 0.4, 'triangle', 0.11, i * 0.16));
}
