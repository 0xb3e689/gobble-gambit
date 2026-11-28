// Stage progression, obstacle pacing, and risk/reward shortcut modifiers.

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
    this.spawnTimer = 0.8;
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
    if (distance >= 420 && !this.choiceOfferedAt.has(1)) {
      this.choiceOfferedAt.add(1);
      return {
        id: 1,
        title: 'SMOKEHOUSE CROSSROADS',
        subtitle: 'Farmer Jeb is closing in! Pick your route into the Smokehouse:',
        riskTitle: '[1] HOT HEARTH SHORTCUT',
        riskDesc: 'Dash past glowing roasting ovens & swinging carving knives for 2× SCORE.',
        riskTag: 'HIGH RISK · 2× SCORE',
        safeTitle: '[2] HAYLOFT COVER ROUTE',
        safeDesc: 'Extra hay bales for stealth hiding + restores 1 Heart.',
        safeTag: 'STEADY · +1 HEART',
      };
    }
    if (distance >= 870 && !this.choiceOfferedAt.has(2)) {
      this.choiceOfferedAt.add(2);
      return {
        id: 2,
        title: 'HARVEST KITCHEN BREACH',
        subtitle: 'The back door to freedom is 480m away through the Thanksgiving kitchen!',
        riskTitle: '[1] CARVING COUNTER SPRINT',
        riskDesc: 'Weave under swinging knives & hot ovens for 2× SCORE & Golden Acorns.',
        riskTag: 'HIGH RISK · 2× SCORE',
        safeTitle: '[2] UNDER-TABLE STEALTH',
        safeDesc: 'More banquet tables to duck under + restores 1 Heart.',
        safeTag: 'STEADY · +1 HEART',
      };
    }
    return null;
  }

  updateSpawning(dt, distance, stage, obstacles, collectibles) {
    if (distance > FINISH_DISTANCE - 90) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;

    const baseCadence = Math.max(1.35, 2.1 - stage.id * 0.32 - (this.routeRiskBonus ? 0.14 : 0));
    this.spawnTimer = baseCadence + Math.random() * 0.4;
    const spawnX = CANVAS_WIDTH + 90;

    // Cycle meaningful Thanksgiving set-pieces so ovens, knives, and cover appear reliably
    const slot = this.patternIndex % 5;
    this.patternIndex += 1;

    if (slot === 0) {
      obstacles.push(createRoastingOven(spawnX, stage.id));
      spawnCollectibleArc(collectibles, spawnX - 30, 4, GROUND_Y - 210, this.routeRiskBonus);
    } else if (slot === 1) {
      obstacles.push(createStealthCover(spawnX, stage.key));
      obstacles.push(createCarvingKnife(spawnX + 190, GROUND_Y - 96, 'thrown'));
      spawnCollectibleArc(collectibles, spawnX + 80, 3, GROUND_Y - 125, false);
    } else if (slot === 2) {
      obstacles.push(createCarvingKnife(spawnX + 70, 360, 'swing'));
      if (stage.id >= 1) {
        obstacles.push(createGravySlick(spawnX + 10));
      }
      spawnCollectibleArc(collectibles, spawnX - 20, 4, GROUND_Y - 95, true);
    } else if (slot === 3) {
      obstacles.push(createRoastingOven(spawnX, stage.id));
      obstacles.push(createCarvingKnife(spawnX + 260, 365, 'swing'));
      if (Math.random() < 0.35) {
        spawnBerry(collectibles, spawnX + 130, GROUND_Y - 215);
      }
    } else {
      obstacles.push(createStealthCover(spawnX, stage.key));
      obstacles.push(createRoastingOven(spawnX + 240, stage.id));
      spawnCollectibleArc(collectibles, spawnX + 190, 4, GROUND_Y - 220, true);
    }
  }
}
