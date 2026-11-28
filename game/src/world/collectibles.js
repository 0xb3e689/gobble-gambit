// Collectibles: Heirloom Corn, Golden Acorns, and Cranberry Health Berries.

import { GROUND_Y } from '../engine/constants.js';

export function spawnCollectibleArc(collectibles, startX, count = 4, peakY = GROUND_Y - 155, hasAcorn = false) {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const arc = Math.sin(t * Math.PI);
    collectibles.push({
      kind: hasAcorn && i === Math.floor(count / 2) ? 'acorn' : 'corn',
      x: startX + i * 54,
      y: GROUND_Y - 52 - arc * (GROUND_Y - 52 - peakY),
      r: 18,
      bobPhase: Math.random() * Math.PI * 2,
      collected: false,
    });
  }
}

export function spawnBerry(collectibles, x, y = GROUND_Y - 140) {
  collectibles.push({
    kind: 'berry',
    x,
    y,
    r: 17,
    bobPhase: 0,
    collected: false,
  });
}

export function updateCollectibles(collectibles, dt, scrollSpeed) {
  for (let i = collectibles.length - 1; i >= 0; i--) {
    const item = collectibles[i];
    item.x -= scrollSpeed * dt;
    item.bobPhase += dt * 4.5;
    if (item.collected || item.x < -80) {
      collectibles.splice(i, 1);
    }
  }
}
