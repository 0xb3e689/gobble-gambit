// Collision checks, close-call detection, and collectible pickup logic.

import { SCORING } from './constants.js';
import { getObstacleHazardRect } from '../world/obstacles.js';

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function resolveCollisions(state, sound, particles) {
  const turkeyBox = state.turkey.hurtbox;

  // 1. Collectibles (generous pickup radius)
  for (const item of state.collectibles) {
    if (item.collected) continue;
    const dx = state.turkey.x - item.x;
    const dy = state.turkey.y - 30 - item.y;
    if (dx * dx + dy * dy <= (item.r + 28) * (item.r + 28)) {
      item.collected = true;
      if (item.kind === 'berry') {
        if (state.turkey.lives < state.turkey.maxLives) {
          state.turkey.lives += 1;
          particles.spawnPopup(item.x, item.y - 18, '+1 HEART!', '#ff8fa3', 1.05);
        } else {
          state.addScore(SCORING.acornPoints, 'FULL HEART +250', '#ffcf56');
        }
        sound.playCollect(true);
        particles.spawnSparkles(item.x, item.y, '#ff8fa3', 10);
      } else {
        const pts = item.kind === 'acorn' ? SCORING.acornPoints : SCORING.cornPoints;
        state.cornCollected += 1;
        state.combo = Math.min(8, state.combo + 1);
        state.comboTimer = 3.2;
        const gained = pts * state.director.routeMultiplier;
        state.addScore(gained, `+${gained}`, item.kind === 'acorn' ? '#ffe066' : '#fdf3dc');
        sound.playCollect(item.kind === 'acorn');
        particles.spawnSparkles(item.x, item.y, item.kind === 'acorn' ? '#ffe066' : '#f4b942', 8);
      }
    }
  }

  // 2. Obstacles (Ovens, Carving Knives, Gravy Slick)
  for (const obs of state.obstacles) {
    if (obs.isSlow) {
      if (rectsOverlap(turkeyBox, obs) && state.turkey.onGround) {
        state.turkey.x = Math.max(150, state.turkey.x - 1.6);
      }
      continue;
    }

    const hazardRect = getObstacleHazardRect(obs);
    if (!hazardRect) continue;

    if (rectsOverlap(turkeyBox, hazardRect)) {
      if (state.turkey.takeHit(sound, particles)) {
        state.combo = 1;
        state.shakeTimer = 0.28;
        state.hitStopTimer = 0.045;
        state.lastCause = obs.type === 'oven' ? 'Roasted by the 450°F Oven!' : 'Clipped by the Carving Knife!';
        if (state.turkey.lives <= 0) {
          state.triggerCaught(state.lastCause);
          return;
        }
      }
    } else if (!obs.closeCalled && obs.x + obs.w < state.turkey.x - 16) {
      // Check near-miss close call bonus
      const verticalDist = Math.abs((turkeyBox.y + turkeyBox.h / 2) - (hazardRect.y + hazardRect.h / 2));
      if (verticalDist < 125) {
        obs.closeCalled = true;
        state.closeCalls += 1;
        const pts = SCORING.closeCallPoints * state.director.routeMultiplier;
        state.addScore(pts, `CLOSE CALL! +${pts}`, '#ffe58f');
        sound.playCloseCall();
      }
    }
  }

  // 3. Farmer Jeb catch check
  if (rectsOverlap(turkeyBox, state.farmer.hitbox)) {
    if (state.turkey.takeHit(sound, particles)) {
      state.combo = 1;
      state.shakeTimer = 0.3;
      state.hitStopTimer = 0.05;
      state.farmer.x = Math.max(78, state.farmer.x - 90);
      state.lastCause = 'Nabbed by Farmer Jeb!';
      if (state.turkey.lives <= 0) {
        state.triggerCaught(state.lastCause);
      }
    }
  }
}
