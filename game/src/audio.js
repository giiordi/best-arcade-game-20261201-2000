// A small synthesizer; the audio context is created only after a user gesture.
let context;
let muted = false;
export function unlock() { try { context ??= new (window.AudioContext || window.webkitAudioContext)(); if (context.state === 'suspended') context.resume().catch(() => {}); } catch { /* Silent play remains available. */ } }
export function toggleMute() { muted = !muted; return muted; }
function tone(hz, duration, type, delay = 0, end = hz, volume = 0.045) {
  if (!context || muted) return;
  const now = context.currentTime + delay;
  const oscillator = context.createOscillator(), gain = context.createGain();
  oscillator.type = type; oscillator.frequency.setValueAtTime(hz, now); oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, end), now + duration);
  gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  oscillator.connect(gain); gain.connect(context.destination); oscillator.start(now); oscillator.stop(now + duration);
}
export function sound(name) {
  if (name === 'collect') { tone(660, 0.09, 'sine', 0, 990); tone(1320, 0.12, 'sine', 0.05); }
  if (name === 'nearMiss') tone(1760, 0.075, 'sine', 0, 2200, 0.04);
  if (name === 'gold') { [660, 880, 1320].forEach((v, i) => tone(v, 0.16, 'triangle', i * 0.06)); }
  if (name === 'hit') tone(120, 0.32, 'sawtooth', 0, 28, 0.065);
  if (name === 'pulse') tone(330, 0.24, 'triangle', 0, 45);
  if (name === 'wave') [440, 554, 660, 880].forEach((v, i) => tone(v, 0.2, 'triangle', i * 0.1));
  if (name === 'over') [330, 277, 220, 110].forEach((v, i) => tone(v, 0.32, 'triangle', i * 0.13));
}
