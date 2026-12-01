import { detectNearMisses } from './entities.js';
import { awardNearMiss } from './waves.js';

export function handleNearMisses(state, playSound) {
  const events = detectNearMisses(state);
  for (const rock of events) {
    const points = awardNearMiss(state);
    state.labels.push({ x: state.ship.x, y: state.ship.y - 24, text: `+${points} NEAR MISS`, color: '#f4f0de', life: 1.05, size: 16 });
    playSound('nearMiss');
  }
  return events;
}
