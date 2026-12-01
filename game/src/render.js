import { RULES } from './waves.js';
const C = { paper: '#f4f0de', cyan: '#65e9ef', amber: '#efb456', red: '#f5785e', muted: '#7e9aa4' };
const TAU = Math.PI * 2;
function text(ctx, value, x, y, size = 14, color = C.paper, weight = 600, align = 'left') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`; ctx.textAlign = align; ctx.fillText(value, x, y);
}
function line(ctx, x1, y1, x2, y2, color = '#29404a') { ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function circle(ctx, x, y, r, fill, stroke) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); } }
export function drawTug(ctx, ship, time, icon = false) {
  ctx.save(); ctx.translate(ship.x, ship.y); ctx.rotate(ship.angle);
  if (!icon) {
    const length = ship.boost ? 65 : 37;
    const glow = ctx.createLinearGradient(-18, 0, -length - 20, 0); glow.addColorStop(0, '#66ecf0c0'); glow.addColorStop(1, '#66ecf000');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.moveTo(-13, -9); ctx.lineTo(-length - 10 - Math.sin(time * 24) * 6, 0); ctx.lineTo(-13, 9); ctx.fill();
  }
  ctx.fillStyle = C.paper; ctx.strokeStyle = '#a0c0c9'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(25, 0); ctx.lineTo(-17, -17); ctx.lineTo(-10, -5); ctx.lineTo(-17, 0); ctx.lineTo(-10, 5); ctx.lineTo(-17, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#182f3b'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-3, -6); ctx.lineTo(-3, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.cyan; ctx.fillRect(-19, -7, 5, 14); ctx.fillRect(-12, -17, 5, 4); ctx.fillRect(-12, 13, 5, 4);
  ctx.restore();
  if (ship.invincible > 0 && !icon) { ctx.lineWidth = 1.5; ctx.setLineDash([7, 8]); circle(ctx, ship.x, ship.y, 36, null, '#65e9ef75'); ctx.setLineDash([]); }
}
function rock(ctx, a) {
  ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.rotation);
  ctx.lineJoin = 'round'; ctx.lineWidth = 4;
  ctx.beginPath(); a.vertices.forEach((v, i) => { const angle = i / a.vertices.length * TAU; const x = Math.cos(angle) * a.r * v, y = Math.sin(angle) * a.r * v; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
  const g = ctx.createLinearGradient(-a.r, -a.r, a.r, a.r); g.addColorStop(0, '#c58d47'); g.addColorStop(0.5, '#775633'); g.addColorStop(1, '#3b3230'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#e67953'; ctx.stroke();
  for (const crater of a.craters) { ctx.lineWidth = 1.5; circle(ctx, crater.x * a.r, crater.y * a.r, crater.r * a.r, '#392f2b80', '#e4a35960'); }
  ctx.strokeStyle = '#f5c27090'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-a.r * 0.4, -a.r * 0.5); ctx.lineTo(-a.r * 0.65, -a.r * 0.1); ctx.stroke();
  ctx.restore();
}
function pod(ctx, p, time) {
  const color = p.gold ? '#ffc964' : C.cyan;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.phase) * 0.18);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 32); glow.addColorStop(0, p.gold ? '#f6bd4830' : '#65e9ef20'); glow.addColorStop(1, '#00000000'); ctx.fillStyle = glow; ctx.fillRect(-33, -33, 66, 66);
  ctx.fillStyle = p.gold ? '#59452a' : '#173b43'; ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-10, -12, 20, 24, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = color; ctx.fillRect(-13, -8, 4, 6); ctx.fillRect(9, 3, 4, 6); ctx.fillRect(-5, -5, 10, 10);
  ctx.strokeStyle = '#08151c'; ctx.lineWidth = 1; line(ctx, -4, 0, 4, 0, '#15343e');
  if (p.gold) { ctx.strokeStyle = '#f8c25a70'; ctx.setLineDash([3, 5]); circle(ctx, 0, 0, 24, null, '#f8c25a70'); ctx.setLineDash([]); }
  ctx.restore();
}
function background(ctx, state) {
  const gradient = ctx.createRadialGradient(620, 410, 20, 620, 410, 780); gradient.addColorStop(0, '#112731'); gradient.addColorStop(1, '#070e15'); ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1280, 800);
  ctx.save(); ctx.strokeStyle = '#52818c0c'; ctx.lineWidth = 1;
  for (let x = 0; x < 1280; x += 64) line(ctx, x, 130, x, 688, '#52818c0b');
  for (let y = 150; y < 700; y += 64) line(ctx, 30, y, 1250, y, '#52818c0b');
  for (let i = 0; i < 150; i++) { const x = (i * 237.13 + 19) % 1280, y = (i * i * 61.17 + 23) % 800; ctx.globalAlpha = 0.15 + (i % 5) * 0.07; ctx.fillStyle = '#afd0cd'; ctx.fillRect(x, y, i % 8 === 0 ? 2 : 1, i % 8 === 0 ? 2 : 1); }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#5b899318'; ctx.lineWidth = 1;
  for (const radius of [250, 420, 590, 760]) { ctx.beginPath(); ctx.ellipse(1185, 790, radius * 1.45, radius, -0.18, Math.PI, TAU); ctx.stroke(); }
  ctx.restore();
  line(ctx, 50, 111, 1230, 111); line(ctx, 50, 698, 1230, 698);
  text(ctx, 'D / D', 50, 144, 14, C.cyan, 800); text(ctx, 'ORBITAL SANITATION DIVISION', 110, 144, 11, C.muted, 700);
  text(ctx, 'SECTOR 07  /  LOW ORBIT', 1230, 144, 11, C.muted, 600, 'right');
  for (const [x, y, sx, sy] of [[35, 164, 1, 1], [1245, 164, -1, 1], [35, 680, 1, -1], [1245, 680, -1, -1]]) { line(ctx, x, y, x + 15 * sx, y, '#4b6873'); line(ctx, x, y, x, y + 15 * sy, '#4b6873'); }
}
function footer(ctx, state) {
  text(ctx, 'SALVAGE MANIFEST', 50, 730, 10, C.muted, 700);
  text(ctx, `${String(state.collected % 20).padStart(2, '0')} / 20 PODS`, 50, 755, 20, C.paper, 700);
  for (let i = 0; i < 20; i++) { ctx.fillStyle = i < state.collected % 20 ? C.cyan : '#213842'; ctx.fillRect(50 + i * 9, 767, 6, 5); }
  text(ctx, 'MOVE', 322, 732, 10, C.muted); text(ctx, 'MOUSE / WASD / ↑↓←→', 322, 754, 12);
  text(ctx, 'BOOST', 575, 732, 10, C.muted); text(ctx, 'SPACE / HOLD CLICK', 575, 754, 12);
  text(ctx, 'SHIELD PULSE', 816, 732, 10, C.muted); text(ctx, 'SHIFT / RIGHT CLICK', 816, 754, 12);
  text(ctx, state.cooldown > 0 ? `RECHARGING ${state.cooldown.toFixed(1)}s` : 'READY  −25 PTS', 1045, 732, 11, state.cooldown > 0 ? C.muted : C.cyan);
  text(ctx, 'P TO PAUSE', 1045, 754, 10, C.muted);
}
function title(ctx) {
  ctx.fillStyle = '#071119d9'; ctx.fillRect(0, 163, 1280, 520);
  ctx.fillStyle = C.amber; ctx.fillRect(99, 205, 46, 5); text(ctx, 'THE ORBIT IS A MESS. YOU’RE ON CLEANUP DUTY.', 163, 214, 12, C.amber, 700);
  text(ctx, 'DEBRIS', 93, 315, 100, C.paper, 900); text(ctx, 'DASH', 93, 408, 100, C.paper, 900);
  text(ctx, 'ORBITAL JANITOR', 101, 452, 24, C.cyan, 700);
  text(ctx, 'Collect pods. Dodge rocks. Clock in for chaos.', 102, 493, 17, '#aac0c4', 400);
  ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.roundRect(101, 527, 416, 55, 4); ctx.fill(); text(ctx, 'CLICK OR PRESS ENTER TO START  →', 124, 561, 16, '#07171f', 800);
  text(ctx, '3 LIVES', 102, 620, 12, C.paper); text(ctx, 'ENDLESS WAVES', 216, 620, 12, C.paper); text(ctx, 'ONE VERY DIRTY ORBIT', 394, 620, 12, C.paper);
  ctx.save(); ctx.translate(918, 384); ctx.rotate(-0.18); ctx.strokeStyle = '#52788440'; ctx.lineWidth = 1;
  circle(ctx, 0, 0, 164, null, '#52788440'); ctx.setLineDash([5, 10]); circle(ctx, 0, 0, 193, null, '#52788440'); ctx.setLineDash([]);
  ctx.scale(3.6, 3.6); drawTug(ctx, { x: 0, y: 0, angle: -0.45, boost: true, invincible: 0 }, 1); ctx.restore();
  pod(ctx, { x: 1077, y: 268, gold: false, phase: 1 }, 0); text(ctx, '+10', 1110, 273, 18, C.cyan);
  pod(ctx, { x: 827, y: 541, gold: true, phase: 0 }, 0); text(ctx, '+50', 860, 547, 18, C.amber);
  text(ctx, 'SALVAGE TUG / DD–01', 917, 636, 12, C.muted, 600, 'center');
}
function over(ctx, state) {
  ctx.fillStyle = '#070e16ce'; ctx.fillRect(0, 164, 1280, 520);
  text(ctx, 'SHIFT COMPLETE / TUG LOST', 640, 245, 13, C.amber, 700, 'center');
  text(ctx, 'GAME OVER', 640, 330, 77, C.paper, 900, 'center');
  line(ctx, 443, 359, 837, 359, '#40515b');
  text(ctx, 'FINAL SALVAGE VALUE', 640, 399, 12, C.muted, 700, 'center'); text(ctx, state.score.toLocaleString('en-US'), 640, 469, 64, C.cyan, 800, 'center');
  text(ctx, `WAVE ${String(state.wave).padStart(2, '0')} REACHED     /     ${state.collected} PODS RECOVERED`, 640, 511, 14, '#a6bec2', 600, 'center');
  ctx.fillStyle = C.paper; ctx.beginPath(); ctx.roundRect(477, 553, 326, 51, 3); ctx.fill(); text(ctx, 'Press R to restart', 640, 586, 20, '#0d202a', 700, 'center');
  text(ctx, 'THE MESS WILL STILL BE HERE.', 640, 645, 11, C.muted, 600, 'center');
}
export function render(ctx, state) {
  const time = state.time;
  background(ctx, state);
  ctx.save(); ctx.beginPath(); ctx.rect(34, 164, 1212, 521); ctx.clip();
  for (const a of state.rocks) rock(ctx, a);
  for (const p of state.pods) pod(ctx, p, time);
  for (const t of state.ship.trail) { ctx.globalAlpha = Math.max(0, t.life / 0.38) * 0.23; circle(ctx, t.x, t.y, 7, C.cyan); } ctx.globalAlpha = 1;
  for (const p of state.particles) { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 3, 3); } ctx.globalAlpha = 1;
  if (state.mode !== 'over' && (state.ship.invincible === 0 || Math.sin(time * 25) > -0.3 || state.frozen)) drawTug(ctx, state.ship, time);
  if (state.pulse > 0) { ctx.lineWidth = 3; circle(ctx, state.ship.x, state.ship.y, (1 - state.pulse / 0.4) * 132, null, '#9aeee8'); }
  for (const label of state.labels) text(ctx, label.text, label.x, label.y, label.size || 22, label.color, 800, 'center');
  ctx.restore(); footer(ctx, state);
  if (state.frozen && state.mode === 'playing') {
    text(ctx, 'DEBRIS DASH', 64, 212, 30, C.paper, 900); text(ctx, 'ORBITAL JANITOR', 65, 236, 12, C.cyan);
    text(ctx, 'CYAN CARGO  +10', 65, 661, 11, C.cyan); text(ctx, 'GOLD CARGO  +50', 260, 661, 11, C.amber);
  }
  if (state.banner > 0 && !state.frozen && state.mode === 'playing') { text(ctx, `WAVE ${state.wave} / DEBRIS SURGE`, 640, 220, 30, C.amber, 800, 'center'); }
  if (state.mode === 'title') title(ctx);
  if (state.mode === 'over') over(ctx, state);
  if (state.mode === 'paused') { ctx.fillStyle = '#071119d9'; ctx.fillRect(35, 164, 1210, 521); text(ctx, 'ON BREAK', 640, 388, 64, C.paper, 900, 'center'); text(ctx, 'Press P or Escape to resume', 640, 439, 20, C.cyan, 600, 'center'); }
}
export function updateHud(state) {
  document.getElementById('score').textContent = String(state.score).padStart(6, '0');
  document.getElementById('wave').textContent = String(state.wave).padStart(2, '0');
  const lives = document.getElementById('lives');
  if (lives.dataset.count !== String(state.lives)) { lives.dataset.count = String(state.lives); lives.innerHTML = Array.from({ length: 3 }, (_, i) => `<i class="life${i >= state.lives ? ' lost' : ''}" aria-hidden="true"></i>`).join(''); lives.setAttribute('aria-label', `${state.lives} lives remaining`); }
}
