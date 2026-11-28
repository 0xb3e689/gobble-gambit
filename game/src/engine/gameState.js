// Core game state machine: title, playing, choice, caught, escaped, plus persistence & juicy feedback.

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
import { updateObstacles } from '../world/obstacles.js';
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
    this.obstacles = [];
    this.collectibles = [];
    this.mode = 'title'; // title | playing | choice | caught | escaped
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
    this.pendingChoice = null;
    this.lastCause = 'Caught by Farmer Jeb!';
    this.stage = getStageForDistance(0);
    this.screenUI.showTitle(this.bestScore);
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
        // Ignore storage restrictions in private contexts
      }
    }
  }

  startRun() {
    this.sound.ensureContext();
    this.sound.playGobble();
    this.turkey.reset();
    this.farmer.reset();
    this.director.reset();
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
    this.pendingChoice = null;
    this.stage = getStageForDistance(0);
    this.mode = 'playing';
    this.screenUI.clear();
  }

  returnToTitle() {
    this.mode = 'title';
    this.turkey.reset();
    this.farmer.reset();
    this.obstacles = [];
    this.collectibles = [];
    this.distance = 0;
    this.stage = getStageForDistance(0);
    this.screenUI.showTitle(this.bestScore);
  }

  addScore(points, popupText = null, color = '#fdf3dc') {
    this.score += points;
    if (popupText) {
      this.particles.spawnPopup(this.turkey.x + 12, this.turkey.y - 76, popupText, color, 1.0);
    }
  }

  applyChoice(isRisky) {
    this.director.applyRouteChoice(isRisky);
    if (!isRisky && this.turkey.lives < this.turkey.maxLives) {
      this.turkey.lives += 1;
      this.particles.spawnPopup(this.turkey.x, this.turkey.y - 84, '+1 HEART!', '#9ef0c0', 1.1);
    } else if (isRisky) {
      this.particles.spawnPopup(this.turkey.x, this.turkey.y - 84, '2× SCORE ACTIVE!', '#ffe066', 1.1);
    }
    this.pendingChoice = null;
    this.mode = 'playing';
    this.screenUI.clear();
    this.sound.playGobble();
  }

  triggerCaught(cause) {
    this.mode = 'caught';
    this.saveBestScore(this.score);
    this.screenUI.showEnd({
      escaped: false,
      score: this.score,
      bestScore: this.bestScore,
      distance: this.distance,
      cornCollected: this.cornCollected,
      closeCalls: this.closeCalls,
      cause,
    });
  }

  triggerEscaped() {
    this.mode = 'escaped';
    this.score += SCORING.escapeBonus + this.turkey.lives * SCORING.lifeBonus;
    this.saveBestScore(this.score);
    this.sound.playVictory();
    this.particles.spawnSparkles(this.turkey.x, this.turkey.y - 40, '#ffe066', 16);
    this.screenUI.showEnd({
      escaped: true,
      score: this.score,
      bestScore: this.bestScore,
      distance: FINISH_DISTANCE,
      cornCollected: this.cornCollected,
      closeCalls: this.closeCalls,
      cause: '',
    });
  }

  update(dt, input) {
    this.time += dt;

    if (input.wasPressed('KeyM')) {
      this.sound.toggleMute();
    }

    if (this.mode === 'title') {
      this.worldX += 95 * dt;
      this.turkey.runCycle += dt * 9;
      this.farmer.stride += dt * 7;
      this.particles.update(dt, 95);
      if (input.wasPressed('Enter') || input.wasPressed('Space')) {
        this.startRun();
      }
      return;
    }

    if (this.mode === 'choice') {
      this.particles.update(dt, 40);
      if (input.wasPressed('Digit1')) this.applyChoice(true);
      if (input.wasPressed('Digit2')) this.applyChoice(false);
      return;
    }

    if (this.mode === 'caught' || this.mode === 'escaped') {
      this.particles.update(dt, 35);
      if (input.wasPressed('Enter') || input.wasPressed('KeyR')) {
        this.startRun();
      }
      return;
    }

    // Hit-stop micro-freeze for crisp impact feel
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      return;
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    this.stage = getStageForDistance(this.distance);
    const scrollSpeed = PHYSICS.baseScrollSpeed * this.stage.scrollMult + (this.turkey.dashTimer > 0 ? 110 : 0);
    this.worldX += scrollSpeed * dt;
    this.distance += (scrollSpeed * dt) / 14;
    this.score += dt * 28 * this.director.routeMultiplier;

    // Mid-run risk/reward route decision
    const choice = this.director.shouldTriggerChoice(this.distance);
    if (choice) {
      this.pendingChoice = choice;
      this.mode = 'choice';
      this.screenUI.showChoice(choice);
      return;
    }

    // Check victory at Freedom Door
    if (this.distance >= FINISH_DISTANCE) {
      this.triggerEscaped();
      return;
    }

    this.director.updateSpawning(dt, this.distance, this.stage, this.obstacles, this.collectibles);
    this.turkey.update(dt, input, this.obstacles, this.sound, this.particles);
    this.farmer.update(dt, this.turkey, this.stage, this.sound, this.particles, (pts, txt, col) =>
      this.addScore(pts, txt, col),
    );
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
