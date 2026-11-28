// Stage progression, obstacle pacing, and non-blocking live risk/reward gambits.

import { CANVAS_WIDTH, GROUND_Y, FINISH_DISTANCE } from '../engine/constants.js';
import {
  createRoastingOven,
  createCarvingKnife,
  createStealthCover,
  createGravySlick,
} from './obstacles.js';
import { spawnCollectibleArc, spawnBerry } from './collectibles.js';

export class StageDirector {
  constructor() {
    this.reset();
  }

  reset() {
    this.spawnTimer = 0.75;
    this.patternIndex = 0;
    this.choiceOfferedAt = new Set();
    this.routeMultiplier = 1;
    this.routeRiskBonus = false;
  }

  applyRouteChoice(isRisky) {
    if (isRisky) {
      this.routeMultiplier = 2;
      this.routeRiskBonus = true;
    } else {
      this.routeMultiplier = 1;
      this.routeRiskBonus = false;
    }
  }

  shouldTriggerChoice(distance) {
    if (distance >= 120 && !this.choiceOfferedAt.has(1)) {
      this.choiceOfferedAt.add(1);
      return {
        id: 1,
        title: 'BARNYARD GATE',
        riskTitle: '[1] HEARTH ALLEY',
        riskTag: 'faster ovens · 2× score',
        safeTitle: '[2] HAYLOFT DETOUR',
        safeTag: 'extra hay cover · +1 heart',
      };
    }
    if (distance >= 885 && !this.choiceOfferedAt.has(2)) {
      this.choiceOfferedAt.add(2);
      return {
        id: 2,
        title: 'KITCHEN DOOR',
        riskTitle: '[1] VAULT THE STOVE',
        riskTag: '450°F oven line · 2× score',
        safeTitle: '[2] UNDER THE TABLE',
        safeTag: 'slip past Jeb · +1 heart',
      };
    }
    return null;
  }

  updateSpawning(dt, distance, stage, obstacles, collectibles) {
    if (distance > FINISH_DISTANCE - 90) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;

    const baseCadence = Math.max(1.35, 2.05 - stage.id * 0.3 - (this.routeRiskBonus ? 0.12 : 0));
    this.spawnTimer = baseCadence + Math.random() * 0.38;
    const spawnX = CANVAS_WIDTH + 90;

    const slot = this.patternIndex % 5;
    this.patternIndex += 1;

    if (slot === 0) {
      obstacles.push(createRoastingOven(spawnX, stage.id));
      spawnCollectibleArc(collectibles, spawnX - 30, 4, GROUND_Y - 210, this.routeRiskBonus);
    } else if (slot === 1) {
      obstacles.push(createStealthCover(spawnX, stage.key));
      obstacles.push(createCarvingKnife(spawnX + 195, GROUND_Y - 96, 'thrown'));
      spawnCollectibleArc(collectibles, spawnX + 85, 3, GROUND_Y - 125, false);
    } else if (slot === 2) {
      obstacles.push(createCarvingKnife(spawnX + 70, 360, 'swing'));
      if (stage.id >= 1) {
        obstacles.push(createGravySlick(spawnX + 10));
      }
      spawnCollectibleArc(collectibles, spawnX - 20, 4, GROUND_Y - 95, true);
    } else if (slot === 3) {
      obstacles.push(createRoastingOven(spawnX, stage.id));
      obstacles.push(createCarvingKnife(spawnX + 250, 365, 'swing'));
      if (stage.key === 'kitchen') {
        obstacles.push(createStealthCover(spawnX - 220, 'kitchen'));
      }
      if (Math.random() < 0.35) {
        spawnBerry(collectibles, spawnX + 125, GROUND_Y - 215);
      }
    } else {
      obstacles.push(createStealthCover(spawnX, stage.key));
      obstacles.push(createRoastingOven(spawnX + 245, stage.id));
      spawnCollectibleArc(collectibles, spawnX + 195, 4, GROUND_Y - 220, true);
    }
  }
}
