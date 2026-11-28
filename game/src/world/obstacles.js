// Thanksgiving hazards (Roasting Oven, Carving Knife, Gravy Slick) and stealth cover (Hay Bale, Kitchen Table).

import { GROUND_Y, CANVAS_WIDTH } from '../engine/constants.js';

export function createRoastingOven(x, stageId) {
  return {
    type: 'oven',
    x,
    y: GROUND_Y - 116,
    w: 112,
    h: 116,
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
    mode, // 'swing' (pendulum from ceiling) or 'thrown' (spinning horizontal)
    anchorX: x,
    anchorY: mode === 'swing' ? 148 : y,
    x,
    y: mode === 'swing' ? 395 : y,
    w: 78,
    h: 28,
    ropeLen: 245,
    angle: mode === 'swing' ? -0.75 : 0,
    phase: Math.random() * Math.PI * 2,
    speed: mode === 'thrown' ? 195 : 2.65,
    isHazard: true,
    isCover: false,
    closeCalled: false,
  };
}

export function createStealthCover(x, stageKey) {
  const isKitchen = stageKey === 'kitchen';
  return {
    type: isKitchen ? 'table' : 'hay',
    x,
    y: isKitchen ? GROUND_Y - 82 : GROUND_Y - 68,
    w: isKitchen ? 126 : 94,
    h: isKitchen ? 82 : 68,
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
    w: 118,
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
    if (obs.type === 'knife' && obs.mode === 'swing') {
      obs.anchorX -= scrollSpeed * dt;
      obs.phase += dt * obs.speed;
      obs.angle = Math.sin(obs.phase) * 0.92;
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
      if (obs.steamTimer > 0.24 && obs.x < CANVAS_WIDTH + 40 && obs.x > -120) {
        obs.steamTimer = 0;
        particles.spawnEmbers(obs.x + obs.w * 0.5, obs.y + 42, 2);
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
    // Player-favoring inner firebox + open-door flame zone
    return {
      x: obs.x + 14,
      y: obs.y + 18,
      w: obs.w - 28,
      h: obs.h - 18,
    };
  }
  if (obs.type === 'knife') {
    return {
      x: obs.x + 10,
      y: obs.y + 4,
      w: obs.w - 20,
      h: obs.h - 8,
    };
  }
  return { x: obs.x, y: obs.y, w: obs.w, h: obs.h };
}
