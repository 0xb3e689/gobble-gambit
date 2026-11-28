// Core game state machine: title, playing, paused, caught, escaped, live gambits, objectives, & persistence.

import {
  FINISH_DISTANCE,
  PHYSICS,
  SCORING,
  getStageForDistance,
} from './constants.js';
import { TurkeyPlayer } from '../entities/turkey.js';
import { FarmerAI } from '../entities/farmer.js';
import { ParticleSystem } from '../entities/particles.js';
import { StageDirector } from '../world/stages.js';
import { ObjectiveTracker } from '../world/objectives.js';
import { updateObstacles, createRoastingOven, createCarvingKnife } from '../world/obstacles.js';
import { updateCollectibles } from '../world/collectibles.js';
import { resolveCollisions } from './physics.js';

const STORAGE_KEY = 'gobble_gambit_best_score_v1';

export class GameState {
  constructor(sound, screenUI) {
    this.sound = sound;
    this.screenUI = screenUI;
    this.turkey = new TurkeyPlayer();
    this.farmer = new FarmerAI();
    this.particles = new ParticleSystem();
    this.director = new StageDirector();
    this.objectives = new ObjectiveTracker();
    this.obstacles = [];
    this.collectibles = [];
    this.mode = 'title'; // title | playing | paused | caught | escaped
    this.difficulty = 'classic'; // classic | blitz
    this.bestScore = this.loadBestScore();
    this.time = 0;
    this.worldX = 0;
    this.distance = 0;
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.cornCollected = 0;
    this.closeCalls = 0;
    this.shakeTimer = 0;
    this.hitStopTimer = 0;
    this.stageToastTimer = 0;
    this.liveGambit = null;
    this.liveGambitTimer = 0;
    this.lastCause = 'Caught by Farmer Jeb!';
    this.stage = getStageForDistance(0);
    this.seedTitleProps();
    this.screenUI.showTitle(this.bestScore, this.difficulty);
  }

  seedTitleProps() {
    this.obstacles = [createRoastingOven(1070, 0), createCarvingKnife(1065, 360, 'swing')];
    this.obstacles[1].anchorX = 1125;
    this.obstacles[1].ropeLen = 190;
  }

  setDifficulty(mode) {
    this.difficulty = mode === 'blitz' ? 'blitz' : 'classic';
  }

  loadBestScore() {
    try {
      return Number(window.localStorage.getItem(STORAGE_KEY)) || 0;
    } catch {
      return 0;
    }
  }

  saveBestScore(val) {
    const clean = Math.floor(val);
    if (clean > this.bestScore) {
      this.bestScore = clean;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(clean));
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  startRun() {
    this.sound.ensureContext();
    this.sound.playGobble();
    this.turkey.reset();
    this.farmer.reset();
    this.director.reset();
    this.objectives.reset(this.difficulty);
    if (this.difficulty === 'blitz') {
      this.director.applyRouteChoice(true);
    }
    this.obstacles = [];
    this.collectibles = [];
    this.worldX = 0;
    this.distance = 0;
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.cornCollected = 0;
    this.closeCalls = 0;
    this.shakeTimer = 0;
    this.hitStopTimer = 0;
    this.stageToastTimer = 1.8;
    this.liveGambit = null;
    this.liveGambitTimer = 0;
    this.stage = getStageForDistance(0);
    this.mode = 'playing';
    this.screenUI.clear();
  }

  togglePause() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.screenUI.showPause();
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.screenUI.clear();
    }
  }

  returnToTitle() {
    this.mode = 'title';
    this.turkey.reset();
    this.farmer.reset();
    this.collectibles = [];
    this.distance = 0;
    this.liveGambit = null;
    this.stage = getStageForDistance(0);
    this.seedTitleProps();
    this.screenUI.showTitle(this.bestScore, this.difficulty);
  }

  addScore(points, popupText = null, color = '#fdf3dc') {
    this.score += points;
    if (popupText) {
      this.particles.spawnPopup(this.turkey.x + 28, this.turkey.y - 98, popupText, color, 1.0);
    }
  }

  applyChoice(isRisky) {
    if (!this.liveGambit) return;
    this.director.applyRouteChoice(isRisky);
    if (!isRisky && this.turkey.lives < this.turkey.maxLives) {
      this.turkey.lives += 1;
      this.particles.spawnPopup(this.turkey.x + 24, this.turkey.y - 110, '+1 HEART!', '#9ef0c0', 1.05);
      this.objectives.say('TOM', 'triumph', 'SMART DETOUR! STAYING SHARP!', 2.6);
    } else if (isRisky) {
      this.particles.spawnPopup(this.turkey.x + 24, this.turkey.y - 110, 'HOT ROUTE · 2×!', '#ffe066', 1.05);
      this.objectives.say('TOM', 'triumph', 'TOO FAST FOR THE ROASTING PAN!', 2.6);
    } else {
      this.particles.spawnPopup(this.turkey.x + 24, this.turkey.y - 110, 'DETOUR TAKEN!', '#b7e4c7', 1.0);
    }
    this.liveGambit = null;
    this.liveGambitTimer = 0;
    this.sound.playGobble();
  }

  handleCanvasClick(x, y) {
    // Allow clicking either button on the live HUD Risk/Reward Gambit banner
    if (this.mode === 'playing' && this.liveGambit && y >= 126 && y <= 174) {
      if (x >= 38 && x <= 286) {
        this.applyChoice(true);
        return true;
      }
      if (x >= 300 && x <= 548) {
        this.applyChoice(false);
        return true;
      }
    }
    return false;
  }

  triggerCaught(cause) {
    this.mode = 'caught';
    this.liveGambit = null;
    this.saveBestScore(this.score);
    this.screenUI.showEnd({
      escaped: false,
      score: this.score,
      bestScore: this.bestScore,
      distance: this.distance,
      cornCollected: this.cornCollected,
      closeCalls: this.closeCalls,
      timeBonus: 0,
      cause,
    });
  }

  triggerEscaped() {
    this.mode = 'escaped';
    this.liveGambit = null;
    this.objectives.markEscaped();
    const timeBonus = this.objectives.getTimeBonus();
    this.score += SCORING.escapeBonus + this.turkey.lives * SCORING.lifeBonus + timeBonus;
    this.saveBestScore(this.score);
    this.sound.playVictory();
    this.turkey.x = 1090;
    this.turkey.y = 592;
    this.farmer.x = 156;
    this.obstacles = [];
    this.particles.spawnConfetti(640, 260, 38);
    this.particles.spawnSparkles(1090, 520, '#ffe066', 16);
    this.screenUI.showEnd({
      escaped: true,
      score: this.score,
      bestScore: this.bestScore,
      distance: FINISH_DISTANCE,
      cornCollected: this.cornCollected,
      closeCalls: this.closeCalls,
      timeBonus,
      cause: '',
    });
  }

  update(dt, input) {
    this.time += dt;

    if (input.wasPressed('KeyM')) {
      this.sound.toggleMute();
    }

    if (this.mode === 'playing' && (input.wasPressed('KeyP') || input.wasPressed('Escape'))) {
      this.togglePause();
      return;
    }

    if (this.mode === 'paused') {
      if (input.wasPressed('KeyP') || input.wasPressed('Escape')) this.togglePause();
      if (input.wasPressed('KeyR')) this.startRun();
      return;
    }

    if (this.mode === 'title') {
      this.worldX += 95 * dt;
      this.turkey.runCycle += dt * 9;
      this.farmer.stride += dt * 7;
      for (const obs of this.obstacles) {
        if (obs.type === 'oven') {
          obs.heatPhase += dt * 5;
          obs.steamTimer += dt;
          if (obs.steamTimer > 0.32) {
            obs.steamTimer = 0;
            this.particles.spawnEmbers(obs.x + obs.w * 0.5, obs.y + 42, 2);
            this.particles.spawnSteam(obs.x + obs.w * 0.5, obs.y + 6);
          }
        } else if (obs.type === 'knife') {
          obs.phase += dt * 2.1;
          obs.angle = Math.sin(obs.phase) * 0.65;
          obs.x = obs.anchorX + Math.sin(obs.angle) * obs.ropeLen - obs.w / 2;
          obs.y = obs.anchorY + Math.cos(obs.angle) * obs.ropeLen - obs.h / 2;
        }
      }
      this.particles.update(dt, 95);
      if (input.wasPressed('Enter') || input.wasPressed('Space')) {
        this.startRun();
      }
      return;
    }

    if (this.mode === 'caught' || this.mode === 'escaped') {
      this.particles.update(dt, 35);
      if (input.wasPressed('Enter') || input.wasPressed('KeyR')) {
        this.startRun();
      }
      return;
    }

    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      return;
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    if (this.stageToastTimer > 0) {
      this.stageToastTimer = Math.max(0, this.stageToastTimer - dt);
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    // Handle live non-blocking Risk/Reward Gambit input ([1] / [2])
    if (this.liveGambit) {
      this.liveGambitTimer -= dt;
      if (input.wasPressed('Digit1')) {
        this.applyChoice(true);
      } else if (input.wasPressed('Digit2')) {
        this.applyChoice(false);
      } else if (this.liveGambitTimer <= 0) {
        this.applyChoice(false);
      }
    }

    const prevStageId = this.stage.id;
    this.stage = getStageForDistance(this.distance);
    if (this.stage.id !== prevStageId) {
      this.stageToastTimer = 2.4;
      if (this.stage.id === 2) {
        this.objectives.say('JEB', 'angry', 'GET BACK IN THE ROASTING PAN!', 3.6);
      }
    }

    const blitzBoost = this.difficulty === 'blitz' ? 1.1 : 1.0;
    const scrollSpeed =
      PHYSICS.baseScrollSpeed * this.stage.scrollMult * blitzBoost + (this.turkey.dashTimer > 0 ? 110 : 0);
    this.worldX += scrollSpeed * dt;
    this.distance += (scrollSpeed * dt) / 14;
    this.score += dt * 28 * this.director.routeMultiplier;

    const choice = this.director.shouldTriggerChoice(this.distance);
    if (choice) {
      this.liveGambit = choice;
      this.liveGambitTimer = 10.0;
      this.sound.playAlert();
    }

    this.objectives.update(dt, this);
    if (this.objectives.dinnerBellRemaining <= 0) {
      this.triggerCaught('The Thanksgiving Dinner Bell rang before you reached the door!');
      return;
    }

    if (this.distance >= FINISH_DISTANCE) {
      this.triggerEscaped();
      return;
    }

    this.director.updateSpawning(dt, this.distance, this.stage, this.obstacles, this.collectibles);
    this.turkey.update(dt, input, this.obstacles, this.sound, this.particles);
    this.farmer.update(dt, this.turkey, this.stage, this.sound, this.particles, (pts, txt, col) => {
      this.addScore(pts, txt, col);
      this.objectives.recordStealthEvade();
    });
    updateObstacles(this.obstacles, dt, scrollSpeed, this.particles);
    updateCollectibles(this.collectibles, dt, scrollSpeed);
    this.particles.update(dt, scrollSpeed);
    resolveCollisions(this, this.sound, this.particles);

    this.sound.updateMusic(
      dt,
      this.mode === 'playing',
      this.stage.id,
      this.farmer.state === 'CHASE' || this.farmer.state === 'CORNERING',
    );
  }
}
