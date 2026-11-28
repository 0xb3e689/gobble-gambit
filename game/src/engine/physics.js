// Collision checks, Narrow-Escape Chain detection (ovens, knives, thrown nets), and collectible pickups.

import { SCORING, getStreakTier } from './constants.js';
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
    if (dx * dx + dy * dy <= (item.r + 30) * (item.r + 30)) {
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
        state.comboTimer = 3.4;
        const gained = pts * state.director.routeMultiplier;
        state.addScore(gained, `+${gained}`, item.kind === 'acorn' ? '#ffe066' : '#fdf3dc');
        sound.playCollect(item.kind === 'acorn');
        particles.spawnSparkles(item.x, item.y, item.kind === 'acorn' ? '#ffe066' : '#f4b942', 8);
      }
    }
  }

  // 2. Obstacles (Ovens, Carving Knives, Thrown Rope Nets, Gravy Slicks)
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
        state.narrowChain = 0;
        state.shakeTimer = 0.28;
        state.hitStopTimer = 0.045;
        state.lastCause =
          obs.type === 'oven'
            ? 'Roasted by the 450°F Oven!'
            : obs.type === 'net'
              ? 'Snared by Farmer Jeb’s Rope Net!'
              : 'Clipped by the Carving Knife!';
        if (state.turkey.lives <= 0) {
          state.triggerCaught(state.lastCause);
          return;
        }
      }
    } else {
      // Narrow-escape close call (passed an oven/knife going left, or jumped over a net passing right)
      const clearedScroll = obs.type !== 'net' && obs.x + obs.w < state.turkey.x - 16;
      const clearedNet = obs.type === 'net' && obs.x > state.turkey.x + 24;
      if (!obs.closeCalled && (clearedScroll || clearedNet)) {
        const verticalDist = Math.abs(turkeyBox.y + turkeyBox.h / 2 - (hazardRect.y + hazardRect.h / 2));
        if (verticalDist < 138) {
          obs.closeCalled = true;
          state.closeCalls += 1;
          state.narrowChain += 1;
          state.narrowChainTimer = 6.5;
          const tier = getStreakTier(state.narrowChain);
          const base = obs.type === 'net' ? SCORING.netDodgePoints : SCORING.closeCallPoints;
          const pts = base * state.director.routeMultiplier;
          const tag = obs.type === 'net' ? `NET DODGED! +${pts}` : `${tier.label}! +${pts}`;
          state.addScore(pts, tag, '#ffe58f');
          particles.spawnNarrowRing(state.turkey.x, state.turkey.y - 38);
          sound.playCloseCall();
        }
      }
    }
  }

  // 3. Farmer Jeb catch check
  if (rectsOverlap(turkeyBox, state.farmer.hitbox)) {
    if (state.turkey.takeHit(sound, particles)) {
      state.combo = 1;
      state.narrowChain = 0;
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
