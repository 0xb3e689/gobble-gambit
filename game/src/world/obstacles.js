// Thanksgiving hazards (2.5D Roasting Oven, Carving Knife, Thrown Rope Net, Gravy Slick) & stealth cover (Hay Bale, Banquet Table).

import { GROUND_Y, CANVAS_WIDTH } from '../engine/constants.js';

export function createRoastingOven(x, stageId) {
  return {
    type: 'oven',
    x,
    y: GROUND_Y - 120,
    w: 118,
    h: 120,
    isHazard: true,
    isCover: false,
    heatPhase: Math.random() * Math.PI * 2,
    steamTimer: 0,
    closeCalled: false,
    tempLabel: stageId >= 2 ? '450°F' : '425°F',
  };
}

export function createCarvingKnife(x, y, mode = 'swing') {
  return {
    type: 'knife',
    mode,
    anchorX: x,
    anchorY: mode === 'swing' ? 146 : y,
    x,
    y: mode === 'swing' ? 392 : y,
    w: 82,
    h: 30,
    ropeLen: 244,
    angle: mode === 'swing' ? -0.75 : 0,
    phase: Math.random() * Math.PI * 2,
    speed: mode === 'thrown' ? 195 : 2.6,
    isHazard: true,
    isCover: false,
    closeCalled: false,
  };
}

export function createThrownNet(startX, startY) {
  return {
    type: 'net',
    x: startX,
    y: startY - 22,
    w: 76,
    h: 52,
    vx: 225,
    vy: -390,
    angle: 0,
    isHazard: true,
    isCover: false,
    closeCalled: false,
    life: 2.3,
  };
}

export function createStealthCover(x, stageKey) {
  const isKitchen = stageKey === 'kitchen';
  return {
    type: isKitchen ? 'table' : 'hay',
    x,
    y: isKitchen ? GROUND_Y - 86 : GROUND_Y - 70,
    w: isKitchen ? 136 : 98,
    h: isKitchen ? 86 : 70,
    isHazard: false,
    isCover: true,
    closeCalled: false,
  };
}

export function createGravySlick(x) {
  return {
    type: 'gravy',
    x,
    y: GROUND_Y - 14,
    w: 122,
    h: 16,
    isHazard: false,
    isSlow: true,
    isCover: false,
    closeCalled: false,
  };
}

export function updateObstacles(obstacles, dt, scrollSpeed, particles) {
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    if (obs.type === 'net') {
      obs.life -= dt;
      obs.x += obs.vx * dt;
      obs.y += obs.vy * dt;
      obs.vy += 350 * dt;
      obs.angle += dt * 5.2;
      if (obs.life <= 0 || obs.x > CANVAS_WIDTH + 120 || obs.y > GROUND_Y + 30) {
        obstacles.splice(i, 1);
      }
      continue;
    }

    if (obs.type === 'knife' && obs.mode === 'swing') {
      obs.anchorX -= scrollSpeed * dt;
      obs.phase += dt * obs.speed;
      obs.angle = Math.sin(obs.phase) * 0.9;
      obs.x = obs.anchorX + Math.sin(obs.angle) * obs.ropeLen - obs.w / 2;
      obs.y = obs.anchorY + Math.cos(obs.angle) * obs.ropeLen - obs.h / 2;
    } else if (obs.type === 'knife' && obs.mode === 'thrown') {
      obs.x -= (scrollSpeed + obs.speed) * dt;
      obs.angle -= dt * 11;
    } else {
      obs.x -= scrollSpeed * dt;
    }

    if (obs.type === 'oven') {
      obs.heatPhase += dt * 5.2;
      obs.steamTimer += dt;
      if (obs.steamTimer > 0.22 && obs.x < CANVAS_WIDTH + 40 && obs.x > -120) {
        obs.steamTimer = 0;
        particles.spawnEmbers(obs.x + obs.w * 0.5, obs.y + 42, 3);
        particles.spawnSteam(obs.x + obs.w * 0.5, obs.y + 8);
      }
    }

    if (obs.x + obs.w < -180 && (obs.anchorX ?? obs.x) < -180) {
      obstacles.splice(i, 1);
    }
  }
}

export function getObstacleHazardRect(obs) {
  if (!obs.isHazard) return null;
  if (obs.type === 'oven') {
    return {
      x: obs.x + 15,
      y: obs.y + 20,
      w: obs.w - 30,
      h: obs.h - 20,
    };
  }
  if (obs.type === 'knife') {
    return {
      x: obs.x + 12,
      y: obs.y + 5,
      w: obs.w - 24,
      h: obs.h - 10,
    };
  }
  if (obs.type === 'net') {
    // Fair center snare box so jumping or dashing cleanly clears the thrown net
    return {
      x: obs.x + 16,
      y: obs.y + 12,
      w: obs.w - 32,
      h: obs.h - 24,
    };
  }
  return { x: obs.x, y: obs.y, w: obs.w, h: obs.h };
}
