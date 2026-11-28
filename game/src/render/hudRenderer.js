// Crisp top HUD bar (Score, Streak Ladder, 3-Stage Progress with turkey marker, Dinner Bell timer, Lives) + Tactile Dock.

import { CANVAS_WIDTH, FINISH_DISTANCE } from '../engine/constants.js';
import { PALETTE } from './palette.js';
import {
  drawStreakLadder,
  drawTactileEscapeDock,
  drawEscapeChecklist,
  drawLiveGambitBanner,
} from './tactileDock.js';

export function drawHUD(ctx, state) {
  ctx.save();

  // Top HUD bar container
  ctx.fillStyle = 'rgba(30, 15, 9, 0.92)';
  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(18, 12, CANVAS_WIDTH - 36, 70, 16);
  ctx.fill();
  ctx.stroke();

  // 1. SCORE & STREAK (Left)
  ctx.fillStyle = '#f4b942';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 38, 34);

  ctx.fillStyle = '#fdf3dc';
  ctx.font = '900 31px "Trebuchet MS", sans-serif';
  ctx.fillText(String(Math.floor(state.score)).padStart(5, '0'), 38, 66);

  if (state.combo > 1 || state.director.routeMultiplier > 1) {
    const badgeText =
      state.director.routeMultiplier > 1
        ? `HOT ROUTE · ×${state.combo}`
        : `COMBO ×${state.combo}`;
    ctx.fillStyle = state.director.routeMultiplier > 1 ? '#c1292e' : '#d95d1e';
    ctx.strokeStyle = '#ffe58f';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(158, 32, 144, 30, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, 230, 52);
  }

  // 2. STAGE & DISTANCE PROGRESS BAR (Center)
  const barX = 330;
  const barW = 456;
  const pct = Math.min(1, state.distance / FINISH_DISTANCE);

  ctx.fillStyle = '#fdf3dc';
  ctx.font = '900 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.stage.shortLabel, barX, 34);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe58f';
  ctx.fillText(`${Math.floor(state.distance)}m / ${FINISH_DISTANCE}m`, barX + barW, 34);

  ctx.fillStyle = '#4a2a18';
  ctx.beginPath();
  ctx.roundRect(barX, 45, barW, 18, 9);
  ctx.fill();

  const fillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  fillGrad.addColorStop(0, '#e06d24');
  fillGrad.addColorStop(1, '#f4d35e');
  ctx.fillStyle = fillGrad;
  ctx.beginPath();
  ctx.roundRect(barX, 45, Math.max(18, barW * pct), 18, 9);
  ctx.fill();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  for (const mark of [430 / FINISH_DISTANCE, 880 / FINISH_DISTANCE]) {
    const mx = barX + barW * mark;
    ctx.beginPath();
    ctx.moveTo(mx, 45);
    ctx.lineTo(mx, 63);
    ctx.stroke();
  }

  const markerX = barX + Math.min(barW - 6, Math.max(10, barW * pct));
  ctx.fillStyle = '#fdf3dc';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(markerX, 54, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.arc(markerX + 2, 54, 4, 0, Math.PI * 2);
  ctx.fill();

  // 3. DINNER BELL URGENCY COUNTDOWN (Center-Right)
  const bellSec = Math.ceil(state.objectives.dinnerBellRemaining);
  const mins = String(Math.floor(bellSec / 60)).padStart(2, '0');
  const secs = String(bellSec % 60).padStart(2, '0');
  const urgent = bellSec <= 20;

  ctx.fillStyle = urgent ? '#c1292e' : 'rgba(244, 185, 66, 0.16)';
  ctx.strokeStyle = urgent ? '#ffcf56' : 'rgba(244, 185, 66, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(814, 22, 184, 48, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = urgent ? '#ffe58f' : '#f4b942';
  ctx.font = '900 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DINNER BELL', 906, 39);

  ctx.fillStyle = '#fffaf0';
  ctx.font = '900 22px "Trebuchet MS", sans-serif';
  ctx.fillText(`${mins}:${secs}`, 906, 63);

  // 4. LIVES / HEARTS (Right)
  ctx.fillStyle = '#f4b942';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('LIVES', CANVAS_WIDTH - 40, 34);

  for (let i = 0; i < state.turkey.maxLives; i++) {
    const hx = CANVAS_WIDTH - 140 + i * 44;
    const hy = 55;
    drawHeartIcon(ctx, hx, hy, i < state.turkey.lives);
  }

  // Narrow-Escape Tier Ladder, Quantified Escape Plan, Your Call Banner, & Bottom Tactile Console
  drawStreakLadder(ctx, state);
  drawEscapeChecklist(ctx, state);
  drawLiveGambitBanner(ctx, state);
  drawTactileEscapeDock(ctx, state);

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
