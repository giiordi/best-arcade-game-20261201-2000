import { difficulty } from './waves.js';
export const FIELD = { left: 35, right: 1245, top: 146, bottom: 681 };
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function tug() { return { x: 640, y: 435, vx: 0, vy: 0, angle: -Math.PI / 2, r: 15, invincible: 2, stun: 0, boost: false, trail: [] }; }
export function asteroid(random, wave, ship, edge = false) {
  const level = difficulty(wave);
  let x, y;
  for (let i = 0; i < 30; i++) {
    x = FIELD.left + random() * (FIELD.right - FIELD.left);
    y = FIELD.top + random() * (FIELD.bottom - FIELD.top);
    if (Math.hypot(x - ship.x, y - ship.y) > 180) break;
  }
  if (edge) x = random() > 0.5 ? FIELD.left - 65 : FIELD.right + 65;
  const heading = random() * Math.PI * 2;
  return { x, y, r: 24 + random() * 29, vx: Math.cos(heading) * level.speed * (0.7 + random() * 0.6), vy: Math.sin(heading) * level.speed * 0.7, rotation: random() * 6.28, spin: (random() - 0.5) * 0.5, vertices: Array.from({ length: 10 }, () => 0.75 + random() * 0.25), craters: Array.from({ length: 4 }, () => ({ x: (random() - 0.5) * 0.95, y: (random() - 0.5) * 0.95, r: 0.09 + random() * 0.12 })), nearMissAwarded: false, hit: false, shattered: false };
}
export function cargo(random, rocks, gold = false) {
  let x = 100 + random() * 1080, y = 190 + random() * 430;
  if (gold && rocks.length) {
    const rock = rocks[Math.floor(random() * rocks.length)];
    x = Math.max(65, Math.min(1215, rock.x + rock.r + 29));
    y = Math.max(175, Math.min(645, rock.y + 14));
  }
  return { x, y, r: gold ? 12 : 10, gold, phase: random() * 6.28, vx: (random() - 0.5) * 16, vy: (random() - 0.5) * 16 };
}
export function populate(state, random, reset = false) {
  const level = difficulty(state.wave);
  if (reset) { state.rocks = []; state.pods = []; }
  while (state.rocks.length < level.rocks) state.rocks.push(asteroid(random, state.wave, state.ship, !reset));
  while (state.pods.length < level.pods) state.pods.push(cargo(random, state.rocks, state.pods.filter(p => p.gold).length < level.gold));
}
function wrap(body, padding) {
  if (body.x < FIELD.left - padding) body.x = FIELD.right + padding;
  if (body.x > FIELD.right + padding) body.x = FIELD.left - padding;
  if (body.y < FIELD.top - padding) body.y = FIELD.bottom + padding;
  if (body.y > FIELD.bottom + padding) body.y = FIELD.top - padding;
}
export function move(state, input, dt) {
  const ship = state.ship;
  ship.invincible = Math.max(0, ship.invincible - dt);
  ship.stun = Math.max(0, ship.stun - dt);
  const dx = (input.keys.has('ArrowRight') || input.keys.has('KeyD') ? 1 : 0) - (input.keys.has('ArrowLeft') || input.keys.has('KeyA') ? 1 : 0);
  const dy = (input.keys.has('ArrowDown') || input.keys.has('KeyS') ? 1 : 0) - (input.keys.has('ArrowUp') || input.keys.has('KeyW') ? 1 : 0);
  let tx = 0, ty = 0;
  if (dx || dy) { const length = Math.hypot(dx, dy); tx = dx / length; ty = dy / length; }
  else if (input.mouseActive) { const length = Math.hypot(input.x - ship.x, input.y - ship.y); if (length > 5) { tx = (input.x - ship.x) / length; ty = (input.y - ship.y) / length; const slow = Math.min(1, length / 65); tx *= slow; ty *= slow; } }
  ship.boost = (input.keys.has('Space') || input.down) && ship.stun === 0;
  const speed = ship.stun > 0 ? 45 : ship.boost ? 440 : 255;
  const ease = 1 - Math.exp(-dt * 12);
  ship.vx += (tx * speed - ship.vx) * ease;
  ship.vy += (ty * speed - ship.vy) * ease;
  if (Math.hypot(ship.vx, ship.vy) > 10) ship.angle = Math.atan2(ship.vy, ship.vx);
  ship.x = Math.max(FIELD.left + 18, Math.min(FIELD.right - 18, ship.x + ship.vx * dt));
  ship.y = Math.max(FIELD.top + 18, Math.min(FIELD.bottom - 18, ship.y + ship.vy * dt));
  ship.trail.unshift({ x: ship.x, y: ship.y, life: 0.38 });
  if (ship.trail.length > 28) ship.trail.pop();
  ship.trail.forEach(p => p.life -= dt);
  ship.trail = ship.trail.filter(p => p.life > 0);
  for (const rock of state.rocks) { rock.x += rock.vx * dt; rock.y += rock.vy * dt; rock.rotation += rock.spin * dt; wrap(rock, rock.r + 15); }
  for (const pod of state.pods) { pod.x += pod.vx * dt; pod.y += pod.vy * dt; pod.phase += dt * 2; wrap(pod, 15); }
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  state.particles = state.particles.filter(p => p.life > 0);
  for (const p of state.labels) { p.y -= dt * 27; p.life -= dt; }
  state.labels = state.labels.filter(p => p.life > 0);
}
export function asteroidCollisionGap(ship, rock) {
  return distance(ship, rock) - (ship.r + rock.r * 0.83);
}
export function markAsteroidHit(rock) { rock.hit = true; }
export function markAsteroidShattered(rock) { rock.shattered = true; }
export function detectNearMisses(state, threshold = 28) {
  if (state.mode !== 'playing' || state.lives <= 0 || state.frozen) return [];
  const nearMisses = [];
  for (const rock of state.rocks) {
    if (rock.nearMissAwarded || rock.hit || rock.shattered) continue;
    const gap = asteroidCollisionGap(state.ship, rock);
    if (gap > 0 && gap <= threshold) { rock.nearMissAwarded = true; nearMisses.push(rock); }
  }
  return nearMisses;
}
export function burst(state, x, y, color, random, count = 16) {
  for (let i = 0; i < count; i++) { const angle = random() * 6.28, speed = 25 + random() * 150; state.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.3 + random() * 0.5, color }); }
}
