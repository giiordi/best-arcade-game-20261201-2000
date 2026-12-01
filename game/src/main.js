import { tug, populate, move, distance, cargo, burst, markAsteroidHit, markAsteroidShattered } from './entities.js';
import { seedRandom, collect, RULES } from './waves.js';
import { handleNearMisses } from './near-miss.js';
import { render, updateHud } from './render.js';
import { unlock, sound, toggleMute } from './audio.js';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const input = { keys: new Set(), mouseActive: false, x: 640, y: 435, down: false };
let random = seedRandom(9254), state, previous = 0;
function createState() {
  return { ship: tug(), rocks: [], pods: [], particles: [], labels: [], score: 0, lives: 3, wave: 1, collected: 0, mode: 'title', time: 0, cooldown: 0, pulse: 0, banner: 0, frozen: false };
}
function begin() {
  random = seedRandom(9254); state = createState(); state.mode = 'playing'; state.banner = 2; populate(state, random, true); unlock();
  input.down = false; input.mouseActive = false; input.keys.clear();
  document.getElementById('accessible').textContent = 'Shift started. Collect pods and dodge rocks.';
}
function preset(name) {
  state = createState(); random = seedRandom(name === 'wave' ? 84567 : 1240);
  if (name === 'cover' || name === 'wave' || name === 'over') {
    state.wave = name === 'cover' ? 3 : name === 'wave' ? 6 : 8;
    state.score = name === 'cover' ? 1240 : name === 'wave' ? 4800 : 6370;
    state.lives = name === 'cover' ? 3 : name === 'wave' ? 2 : 0;
    state.collected = name === 'cover' ? 47 : name === 'wave' ? 113 : 154;
    state.mode = name === 'over' ? 'over' : 'playing';
  }
  populate(state, random, true); state.frozen = true; state.time = 1.25;
  state.ship.x = 648; state.ship.y = 428; state.ship.angle = -0.5; state.ship.invincible = 0; state.ship.boost = true;
  if (name !== 'title') {
    // Composition comes from real, seeded entities; no screenshot-only drawings.
    const positions = [[210,337,51],[430,230,35],[934,290,57],[1136,508,44],[820,596,50],[380,558,42],[108,555,31],[1095,220,29],[756,214,27],[990,628,30],[533,647,24],[1192,359,25]];
    state.rocks.forEach((rock, i) => { if (positions[i]) [rock.x, rock.y, rock.r] = positions[i]; });
    state.rocks = state.rocks.filter(rock => distance(rock, state.ship) > rock.r + 90);
    state.pods[0] = { ...state.pods[0], x: 1008, y: 314, gold: true };
    state.pods[1] = { ...state.pods[1], x: 690, y: 397, gold: false };
    state.pods[2] = { ...state.pods[2], x: 790, y: 355, gold: false };
    state.pods[3] = { ...state.pods[3], x: 491, y: 460, gold: false };
    for (let i = 0; i < 23; i++) state.ship.trail.push({ x: 624 - i * 6, y: 442 + i * 1.9, life: 0.38 - i * 0.015 });
    state.labels.push({ x: 606, y: 390, text: '+10', color: '#65e9ef', life: 1 });
  }
}
function pulse() {
  if (state.mode !== 'playing' || state.frozen || state.cooldown > 0 || state.score < RULES.pulse) return;
  state.score -= RULES.pulse; state.cooldown = 3; state.pulse = 0.4; sound('pulse');
  let closest = null, gap = Infinity;
  for (const rock of state.rocks) { const d = distance(rock, state.ship) - rock.r; if (d < 132 && d < gap) { closest = rock; gap = d; } }
  if (closest) { markAsteroidShattered(closest); burst(state, closest.x, closest.y, '#efb456', random, 34); state.rocks.splice(state.rocks.indexOf(closest), 1); }
}
function togglePause() { if (!state.frozen && (state.mode === 'playing' || state.mode === 'paused')) { state.mode = state.mode === 'paused' ? 'playing' : 'paused'; input.keys.clear(); input.down = false; } }
function toggleSound() { unlock(); const muted = toggleMute(); const button = document.getElementById('mute'); button.textContent = `SOUND ${muted ? 'OFF' : 'ON'} [M]`; button.setAttribute('aria-pressed', String(muted)); }
window.addEventListener('keydown', event => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.code) && event.code !== 'Tab') event.preventDefault();
  if (event.repeat) return;
  unlock();
  if (event.code === 'KeyM') { toggleSound(); return; }
  if (event.code === 'KeyR' || event.code === 'Enter' && (state.mode === 'title' || state.mode === 'over' || state.frozen)) { begin(); return; }
  if (event.code === 'Escape' || event.code === 'KeyP') { togglePause(); return; }
  input.keys.add(event.code);
  if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') pulse();
});
window.addEventListener('keyup', event => input.keys.delete(event.code));
canvas.addEventListener('pointermove', event => { const rect = canvas.getBoundingClientRect(); input.x = (event.clientX - rect.left) / rect.width * 1280; input.y = (event.clientY - rect.top) / rect.height * 800; input.mouseActive = true; });
canvas.addEventListener('pointerdown', event => { event.preventDefault(); unlock(); if (state.mode === 'title' || state.mode === 'over' || state.frozen) { begin(); return; } if (event.button === 2) pulse(); else { input.down = true; input.mouseActive = true; } });
window.addEventListener('pointerup', () => { input.down = false; });
canvas.addEventListener('contextmenu', event => event.preventDefault());
window.addEventListener('blur', () => { input.keys.clear(); input.down = false; if (state.mode === 'playing' && !state.frozen) state.mode = 'paused'; });
document.addEventListener('visibilitychange', () => { if (document.hidden && state.mode === 'playing' && !state.frozen) togglePause(); });
document.getElementById('mute').addEventListener('click', toggleSound);
function update(dt) {
  if (state.frozen || state.mode !== 'playing') return;
  state.time += dt; state.cooldown = Math.max(0, state.cooldown - dt); state.pulse = Math.max(0, state.pulse - dt); state.banner = Math.max(0, state.banner - dt);
  move(state, input, dt);
  handleNearMisses(state, sound);
  for (let i = state.pods.length - 1; i >= 0; i--) {
    const pod = state.pods[i];
    if (distance(state.ship, pod) < state.ship.r + pod.r) {
      const result = collect(state, pod); sound(pod.gold ? 'gold' : 'collect');
      burst(state, pod.x, pod.y, pod.gold ? '#ffc964' : '#65e9ef', random);
      state.labels.push({ x: pod.x, y: pod.y - 18, life: 0.8, text: `+${result.points}`, color: pod.gold ? '#ffc964' : '#65e9ef' });
      state.pods.splice(i, 1); state.pods.push(cargo(random, state.rocks, pod.gold));
      if (result.advanced) { populate(state, random); sound('wave'); }
    }
  }
  if (state.ship.invincible <= 0) {
    for (const rock of state.rocks) if (distance(state.ship, rock) < state.ship.r + rock.r * 0.83) {
      markAsteroidHit(rock);
      state.lives--; state.ship.invincible = 2.2; state.ship.stun = 0.55; sound('hit'); burst(state, state.ship.x, state.ship.y, '#f5785e', random, 28);
      document.getElementById('accessible').textContent = `${state.lives} lives remaining`;
      if (state.lives <= 0) { state.mode = 'over'; sound('over'); document.getElementById('accessible').textContent = `Game over. Score ${state.score}. Press R to restart.`; }
      break;
    }
  }
}
function frame(now) {
  const dt = Math.min((now - previous) / 1000 || 0, 0.033); previous = now;
  update(dt); render(ctx, state); updateHud(state); requestAnimationFrame(frame);
}
const shot = new URLSearchParams(location.search).get('shot');
if (['cover', 'wave', 'over', 'title'].includes(shot)) preset(shot);
else { state = createState(); populate(state, random, true); }
// Compact state inspection is useful for offline automation and accessibility checks.
window.debrisDash = { snapshot: () => ({ mode: state.mode, score: state.score, lives: state.lives, wave: state.wave, collected: state.collected, rocks: state.rocks.length, pods: state.pods.length, x: state.ship.x, y: state.ship.y, cooldown: state.cooldown, frozen: state.frozen }) };
render(ctx, state); updateHud(state); requestAnimationFrame(frame);
