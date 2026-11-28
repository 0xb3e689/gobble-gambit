// Crisp, contact-sheet-readable HUD: Score, Distance/Stage progress with turkey runner icon, Hearts, Dash, and Stage Toast.

import { CANVAS_WIDTH, CANVAS_HEIGHT, FINISH_DISTANCE, PHYSICS } from '../engine/constants.js';
import { PALETTE } from './palette.js';

export function drawHUD(ctx, state) {
  ctx.save();

  // Top HUD bar container
  ctx.fillStyle = 'rgba(35, 18, 11, 0.88)';
  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(22, 16, CANVAS_WIDTH - 44, 70, 16);
  ctx.fill();
  ctx.stroke();

  // 1. SCORE & COMBO (Left)
  ctx.fillStyle = '#f4b942';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 44, 38);

  ctx.fillStyle = '#fdf3dc';
  ctx.font = '900 31px "Trebuchet MS", sans-serif';
  ctx.fillText(String(Math.floor(state.score)).padStart(5, '0'), 44, 70);

  if (state.combo > 1 || state.director.routeMultiplier > 1) {
    const badgeText =
      state.director.routeMultiplier > 1
        ? `2× ROUTE · ×${state.combo}`
        : `COMBO ×${state.combo}`;
    ctx.fillStyle = state.director.routeMultiplier > 1 ? '#c1292e' : '#d95d1e';
    ctx.strokeStyle = '#ffe58f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(166, 36, 134, 29, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, 233, 55);
  }

  // 2. STAGE & DISTANCE PROGRESS BAR (Center)
  const barX = 336;
  const barW = 460;
  const pct = Math.min(1, state.distance / FINISH_DISTANCE);

  ctx.fillStyle = '#fdf3dc';
  ctx.font = '900 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.stage.shortLabel, barX, 38);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe58f';
  ctx.fillText(`${Math.floor(state.distance)}m / ${FINISH_DISTANCE}m`, barX + barW, 38);

  // Track
  ctx.fillStyle = '#4a2a18';
  ctx.beginPath();
  ctx.roundRect(barX, 49, barW, 18, 9);
  ctx.fill();

  const fillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  fillGrad.addColorStop(0, '#e06d24');
  fillGrad.addColorStop(1, '#f4d35e');
  ctx.fillStyle = fillGrad;
  const fillW = Math.max(18, barW * pct);
  ctx.beginPath();
  ctx.roundRect(barX, 49, fillW, 18, 9);
  ctx.fill();

  // Stage milestone ticks
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  for (const mark of [430 / FINISH_DISTANCE, 880 / FINISH_DISTANCE]) {
    const mx = barX + barW * mark;
    ctx.beginPath();
    ctx.moveTo(mx, 49);
    ctx.lineTo(mx, 67);
    ctx.stroke();
  }

  // Mini turkey progress marker riding the tip of the bar
  const markerX = barX + Math.min(barW - 6, Math.max(10, barW * pct));
  ctx.fillStyle = '#fdf3dc';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(markerX, 58, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.arc(markerX + 2, 58, 4, 0, Math.PI * 2);
  ctx.fill();

  // 3. FEATHER DASH METER
  const dashX = 834;
  const dashReady = Math.max(0, 1 - state.turkey.dashCooldown / PHYSICS.dashCooldown);
  ctx.fillStyle = '#f4b942';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(dashReady >= 1 ? 'DASH READY [E/CLICK]' : 'DASH RECHARGING', dashX, 38);

  ctx.fillStyle = '#4a2a18';
  ctx.beginPath();
  ctx.roundRect(dashX, 49, 170, 18, 9);
  ctx.fill();
  ctx.fillStyle = dashReady >= 1 ? '#52b788' : '#e78b33';
  ctx.beginPath();
  ctx.roundRect(dashX, 49, 170 * dashReady, 18, 9);
  ctx.fill();

  // 4. LIVES / HEARTS (Right)
  ctx.fillStyle = '#f4b942';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('LIVES', CANVAS_WIDTH - 44, 38);

  for (let i = 0; i < state.turkey.maxLives; i++) {
    const hx = CANVAS_WIDTH - 144 + i * 44;
    const hy = 59;
    drawHeartIcon(ctx, hx, hy, i < state.turkey.lives);
  }

  // Stage transition toast banner
  if (state.stageToastTimer > 0) {
    const alpha = Math.min(1, state.stageToastTimer / 0.45);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(35, 18, 11, 0.88)';
    ctx.strokeStyle = '#f4b942';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(CANVAS_WIDTH / 2 - 205, 98, 410, 42, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe58f';
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`NOW ENTERING: ${state.stage.name.toUpperCase()}`, CANVAS_WIDTH / 2, 125);
    ctx.restore();
  }

  // Bottom compact controls hint bar
  ctx.fillStyle = 'rgba(35, 18, 11, 0.78)';
  ctx.beginPath();
  ctx.roundRect(22, CANVAS_HEIGHT - 44, 646, 30, 10);
  ctx.fill();
  ctx.fillStyle = '#fdf3dc';
  ctx.font = '700 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    'A/D Move  ·  W/Space Jump & Flutter  ·  S/Shift Duck & Hide  ·  E/Click Dash  ·  P Pause  ·  M Mute',
    36,
    CANVAS_HEIGHT - 24,
  );

  // Farmer AI status indicator pill (bottom right)
  const alertColor =
    state.farmer.state === 'CORNERING' || state.farmer.state === 'CHASE'
      ? '#c1292e'
      : state.farmer.state === 'SUSPICIOUS'
        ? '#d98218'
        : '#2d6a4f';
  ctx.fillStyle = alertColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(CANVAS_WIDTH - 252, CANVAS_HEIGHT - 48, 230, 34, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  ctx.font = '900 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  const statusMap = {
    PATROL: 'FARMER: PATROLLING',
    SUSPICIOUS: 'FARMER: SEARCHING (?)',
    CHASE: 'FARMER: CHASING (!)',
    CORNERING: 'FARMER: CORNERING (!)',
  };
  ctx.fillText(statusMap[state.farmer.state] ?? 'FARMER: CHASING', CANVAS_WIDTH - 137, CANVAS_HEIGHT - 26);

  ctx.restore();
}

function drawHeartIcon(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#e63946' : '#57362b';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-16, -2, -16, -15, -6, -15);
  ctx.bezierCurveTo(-1, -15, 0, -10, 0, -9);
  ctx.bezierCurveTo(0, -10, 1, -15, 6, -15);
  ctx.bezierCurveTo(16, -15, 16, -2, 0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
