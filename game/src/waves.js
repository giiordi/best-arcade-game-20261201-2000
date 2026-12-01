// One place for the difficulty curve and the economy.
export const RULES = Object.freeze({ cargo: 10, gold: 50, nearMiss: 5, pulse: 25, podsPerWave: 20 });
export function difficulty(wave) {
  return { rocks: Math.min(24, 6 + wave * 2), speed: 27 + wave * 8, pods: 10 + Math.min(wave, 6), gold: Math.min(4, 1 + Math.floor(wave / 2)) };
}
export function collect(state, pod) {
  const points = pod.gold ? RULES.gold : RULES.cargo;
  state.score += points;
  state.collected++;
  const next = 1 + Math.floor(state.collected / RULES.podsPerWave);
  const advanced = next > state.wave;
  if (advanced) { state.wave = next; state.banner = 3; }
  return { points, advanced };
}
export function awardNearMiss(state) {
  state.score += RULES.nearMiss;
  return RULES.nearMiss;
}
export function seedRandom(seed) {
  let value = seed >>> 0;
  return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
}
