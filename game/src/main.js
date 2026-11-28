// Main entry point for Gobble Gambit: Feathers & Fire — initializes Canvas 2D, 2.5D lighting, input, audio, & loop.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './engine/constants.js';
import { InputManager } from './engine/input.js';
import { GameState } from './engine/gameState.js';
import { SoundEngine } from './audio/soundEngine.js';
import { ScreenUI } from './ui/screens.js';
import { drawStageBackground, drawAtmosphericLighting } from './render/backgrounds.js';
import { drawObstacles, drawCollectibles, drawParticles } from './render/hazardArt.js';
import { drawTurkey, drawFarmer, drawBarnHound } from './render/characterArt.js';
import { drawHUD } from './render/hudRenderer.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('ui-overlay');

const input = new InputManager(canvas);
const sound = new SoundEngine();

let state;
const screenUI = new ScreenUI(overlay, {
  onStart: () => state.startRun(),
  onTitle: () => state.returnToTitle(),
  onResume: () => state.togglePause(),
  onDifficulty: (mode) => state.setDifficulty(mode),
  onToggleMute: () => sound.toggleMute(),
});

state = new GameState(sound, screenUI);

function renderFrame() {
  ctx.save();
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  if (state.shakeTimer > 0) {
    const mag = 7 * (state.shakeTimer / 0.3);
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  drawStageBackground(ctx, state.stage.key, state.worldX, state.distance, state.time);
  drawCollectibles(ctx, state.collectibles);
  drawObstacles(ctx, state.obstacles, state.time);
  drawBarnHound(ctx, state.hound, state.time, {
    confused: state.mode === 'escaped',
  });
  drawFarmer(ctx, state.farmer, state.time, {
    defeated: state.mode === 'escaped',
  });
  drawTurkey(ctx, state.turkey, state.time, {
    combo: state.combo,
    routeMultiplier: state.director.routeMultiplier,
    farmerAlert: state.farmer.state === 'CORNERING',
    celebrating: state.mode === 'escaped',
    afterimages: state.particles.afterimages,
  });
  drawAtmosphericLighting(ctx, state.obstacles, state.stage.key, state.time);
  drawParticles(ctx, state.particles);

  if (state.mode === 'playing' || state.mode === 'paused') {
    drawHUD(ctx, state);
  }

  ctx.restore();
}

let lastTs = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;
  if (input.mouseClicked && state.handleCanvasClick(input.mouseX, input.mouseY)) {
    input.mouseClicked = false;
  }
  state.update(dt, input);
  renderFrame();
  input.endFrame();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
