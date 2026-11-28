// Tactile bottom Escape Console, Character Portrait Bark (Jeb / Tom / Biscuit), Analog Alert Dial, 4-Lamp Watch Out Ahead, Quantified Escape Plan, & Your Call Card.

import { CANVAS_WIDTH, CANVAS_HEIGHT, PHYSICS, STREAK_TIERS, getStreakTier } from '../engine/constants.js';
import { PALETTE } from './palette.js';

export function drawStreakLadder(ctx, state) {
  // Compact 4-tier Narrow-Escape Chain strip modeled on Top-3 flight HUD ladders
  const tier = getStreakTier(state.narrowChain);
  ctx.save();
  const stripW = 368;
  const stripX = CANVAS_WIDTH / 2 - stripW / 2;
  const stripY = 89;
  const segW = stripW / STREAK_TIERS.length;

  ctx.fillStyle = 'rgba(30, 15, 9, 0.86)';
  ctx.strokeStyle = 'rgba(244, 185, 66, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(stripX - 3, stripY - 2, stripW + 6, 26, 8);
  ctx.fill();
  ctx.stroke();

  STREAK_TIERS.forEach((t, idx) => {
    const sx = stripX + idx * segW + 2;
    const active = tier.id === t.id;
    const unlocked = tier.id >= t.id;
    ctx.fillStyle = active ? t.color : unlocked ? 'rgba(244, 185, 66, 0.22)' : 'rgba(74, 42, 24, 0.45)';
    ctx.beginPath();
    ctx.roundRect(sx, stripY, segW - 4, 22, 6);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffe58f';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.fillStyle = active ? '#fffaf0' : unlocked ? '#f4d38c' : '#9c7c60';
    ctx.font = '900 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${t.label} ×${t.mult}`, sx + (segW - 4) / 2, stripY + 14.5);
  });
  ctx.restore();
}

export function drawTactileEscapeDock(ctx, state) {
  ctx.save();
  const dockY = CANVAS_HEIGHT - 84;
  const dockH = 72;

  const dockGrad = ctx.createLinearGradient(0, dockY, 0, dockY + dockH);
  dockGrad.addColorStop(0, 'rgba(42, 22, 13, 0.94)');
  dockGrad.addColorStop(1, 'rgba(22, 10, 6, 0.97)');
  ctx.fillStyle = dockGrad;
  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(18, dockY, CANVAS_WIDTH - 36, dockH, 16);
  ctx.fill();
  ctx.stroke();

  // 1. Named Character Portrait Bark (Jeb / Tom / Biscuit)
  drawCharacterBark(ctx, 28, dockY + 7, 326, 58, state);

  // 2. Analog Farmer Alert Dial
  drawAlertDial(ctx, 434, dockY + 54, state);

  // 3. Feather Dash & Controls Panel
  drawDashAndControlsPanel(ctx, 514, dockY + 8, 304, 56, state);

  // 4. Watch Out Ahead (4 Hazard Lamps: OVEN 450°F, KNIFE, ROPE NET, COVER)
  drawWatchOutLamps(ctx, 830, dockY + 8, 420, 56, state);

  ctx.restore();
}

function drawCharacterBark(ctx, x, y, w, h, state) {
  const bark = state.objectives.bark;
  const isSearch = state.farmer.state === 'SUSPICIOUS' || state.turkey.hidden;
  const speaker = bark && bark.timer > 0 ? bark.speaker : 'JEB';
  const mood = bark && bark.timer > 0 ? bark.mood : isSearch ? 'search' : 'angry';
  const line =
    bark && bark.timer > 0
      ? bark.text
      : isSearch
        ? "WHERE'D THAT TURKEY GO?!"
        : state.stage.id === 2
          ? 'GET BACK IN THE ROASTING PAN!'
          : "DON'T YOU RUN OFF, DINNER!";

  ctx.save();
  ctx.fillStyle = 'rgba(253, 243, 220, 0.1)';
  ctx.strokeStyle = 'rgba(244, 185, 66, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  const px = x + 30;
  const py = y + 29;
  ctx.fillStyle =
    speaker === 'TOM'
      ? '#3a7d5c'
      : speaker === 'BISCUIT'
        ? '#c47533'
        : mood === 'search'
          ? '#d98218'
          : '#a42422';
  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(px, py, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (speaker === 'TOM') {
    ctx.fillStyle = '#783c23';
    ctx.beginPath();
    ctx.arc(px - 2, py + 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px + 2, py - 1, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(px + 3, py - 1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4b942';
    ctx.beginPath();
    ctx.moveTo(px + 7, py - 1);
    ctx.lineTo(px + 16, py + 3);
    ctx.lineTo(px + 7, py + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d62828';
    ctx.beginPath();
    ctx.ellipse(px + 8, py + 9, 3, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (speaker === 'BISCUIT') {
    // Mini Biscuit Barn Hound portrait
    ctx.fillStyle = '#e39449';
    ctx.beginPath();
    ctx.arc(px, py + 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c2c16';
    ctx.beginPath();
    ctx.ellipse(px - 9, py + 3, 4.5, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5d2a4';
    ctx.beginPath();
    ctx.ellipse(px + 6, py + 4, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(px + 11, py + 3, 2.5, 0, Math.PI * 2);
    ctx.arc(px + 2, py - 1, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#f2c19b';
    ctx.beginPath();
    ctx.arc(px, py + 4, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eab653';
    ctx.fillRect(px - 15, py - 7, 30, 5);
    ctx.fillRect(px - 9, py - 15, 18, 9);
    ctx.fillStyle = '#a42422';
    ctx.fillRect(px - 9, py - 9, 18, 3);
    ctx.fillStyle = '#5c341d';
    ctx.beginPath();
    ctx.ellipse(px + 3, py + 9, 7, 3, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(px + 3, py + 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#f4b942';
  ctx.font = '900 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  const titleName =
    speaker === 'TOM' ? 'TOM THE TURKEY' : speaker === 'BISCUIT' ? 'BISCUIT THE HOUND' : 'FARMER JEB';
  ctx.fillText(titleName, x + 58, y + 20);

  ctx.fillStyle = '#fdf3dc';
  ctx.font = '800 13.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`"${line}"`, x + 58, y + 42);
  ctx.restore();
}

function drawAlertDial(ctx, cx, cy, state) {
  ctx.save();
  const r = 32;

  const segments = [
    { a0: Math.PI, a1: Math.PI * 1.33, col: '#3a7d5c' },
    { a0: Math.PI * 1.33, a1: Math.PI * 1.66, col: '#e78b33' },
    { a0: Math.PI * 1.66, a1: Math.PI * 2, col: '#d62828' },
  ];
  for (const s of segments) {
    ctx.strokeStyle = s.col;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, s.a0, s.a1);
    ctx.stroke();
  }

  const level = state.turkey.hidden ? 0.14 : Math.max(0.1, Math.min(1, state.farmer.suspicion));
  const needleAng = Math.PI + level * Math.PI;
  ctx.strokeStyle = '#fdf3dc';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(needleAng) * (r - 4), cy + Math.sin(needleAng) * (r - 4));
  ctx.stroke();

  ctx.fillStyle = '#f4b942';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.8, 0, Math.PI * 2);
  ctx.fill();

  const label = state.turkey.hidden
    ? 'HIDDEN'
    : state.farmer.state === 'SUSPICIOUS'
      ? 'SEARCHING (?)'
      : state.farmer.state === 'PATROL'
        ? 'CLEAR'
        : 'SPOTTED (!)';
  ctx.fillStyle = state.turkey.hidden
    ? '#9ef0c0'
    : state.farmer.state === 'SUSPICIOUS'
      ? '#ffe066'
      : '#ff8a75';
  ctx.font = '900 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, cx, cy + 12);
  ctx.restore();
}

function drawDashAndControlsPanel(ctx, x, y, w, h, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(253, 243, 220, 0.08)';
  ctx.strokeStyle = 'rgba(244, 185, 66, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  const dashReady = Math.max(0, 1 - state.turkey.dashCooldown / PHYSICS.dashCooldown);
  ctx.fillStyle = '#f4b942';
  ctx.font = '900 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(dashReady >= 1 ? 'FEATHER DASH READY [E / CLICK]' : 'FEATHER DASH RECHARGING', x + 12, y + 18);

  ctx.fillStyle = '#4a2a18';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 24, w - 24, 12, 6);
  ctx.fill();
  ctx.fillStyle = dashReady >= 1 ? '#52b788' : '#e78b33';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 24, (w - 24) * dashReady, 12, 6);
  ctx.fill();

  ctx.fillStyle = '#e7d5b8';
  ctx.font = '700 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText('[A/D] Move · [Space] Flutter · [S] Hide · [P] Pause', x + 12, y + 50);
  ctx.restore();
}

function drawWatchOutLamps(ctx, x, y, w, h, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(253, 243, 220, 0.08)';
  ctx.strokeStyle = 'rgba(244, 185, 66, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  let ovenNear = false;
  let knifeNear = false;
  let netNear = false;
  let coverNear = false;
  for (const obs of state.obstacles) {
    const dx = obs.x - state.turkey.x;
    if (obs.type === 'net') {
      netNear = true;
    } else if (dx > -90 && dx < 640) {
      if (obs.type === 'oven') ovenNear = true;
      if (obs.type === 'knife') knifeNear = true;
      if (obs.isCover) coverNear = true;
    }
  }

  ctx.fillStyle = '#f4b942';
  ctx.font = '900 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WATCH OUT AHEAD', x + 12, y + 18);

  const lamps = [
    { label: 'OVEN 450°F', active: ovenNear, onCol: '#ff7b29', textCol: '#fff8e7' },
    { label: 'KNIFE', active: knifeNear, onCol: '#e63946', textCol: '#fff8e7' },
    { label: 'ROPE NET', active: netNear, onCol: '#d98218', textCol: '#fff8e7' },
    { label: state.turkey.hidden ? 'HIDDEN ✓' : 'COVER [S]', active: coverNear || state.turkey.hidden, onCol: '#2d6a4f', textCol: '#d8f3dc' },
  ];

  const lampW = 94;
  lamps.forEach((lamp, i) => {
    const lx = x + 10 + i * 101;
    const ly = y + 25;
    ctx.fillStyle = lamp.active ? lamp.onCol : 'rgba(74, 42, 24, 0.65)';
    ctx.strokeStyle = lamp.active ? '#ffe58f' : 'rgba(244, 185, 66, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(lx, ly, lampW, 24, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = lamp.active ? lamp.textCol : '#a6876a';
    ctx.font = '900 10.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lamp.label, lx + lampW / 2, ly + 16);
  });
  ctx.restore();
}

export function drawEscapeChecklist(ctx, state) {
  ctx.save();
  const cardW = 264;
  const cardX = CANVAS_WIDTH - cardW - 20;
  const cardY = 92;
  const cardH = 108;

  ctx.fillStyle = 'rgba(30, 15, 9, 0.84)';
  ctx.strokeStyle = 'rgba(244, 185, 66, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f4b942';
  ctx.font = '900 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ESCAPE PLAN', cardX + 12, cardY + 19);

  state.objectives.objectives.forEach((obj, i) => {
    const ry = cardY + 38 + i * 20;
    ctx.fillStyle = obj.done ? '#74c69d' : '#fdf3dc';
    ctx.font = `${obj.done ? '900' : '700'} 11.5px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(`${obj.done ? '☑' : '☐'} ${obj.label}`, cardX + 12, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = obj.done ? '#9ef0c0' : '#f4cf86';
    ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText(obj.progress, cardX + cardW - 12, ry);
  });
  ctx.restore();
}

export function drawLiveGambitBanner(ctx, state) {
  const choice = state.liveGambit;
  if (!choice) return;

  ctx.save();
  const boxW = 426;
  const boxH = 88;
  const boxX = 20;
  const boxY = 92;

  ctx.fillStyle = 'rgba(30, 15, 9, 0.90)';
  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fdf3dc';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(choice.title, boxX + 14, boxY + 21);

  const pillX = boxX + 14 + ctx.measureText(choice.title).width + 10;
  ctx.fillStyle = '#d95d1e';
  ctx.beginPath();
  ctx.roundRect(pillX, boxY + 8, 76, 17, 5);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.font = '900 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('YOUR CALL', pillX + 38, boxY + 20);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffcf56';
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  ctx.fillText(`${Math.ceil(state.liveGambitTimer)}s`, boxX + boxW - 14, boxY + 21);

  const btnW = 194;
  const btnY = boxY + 30;
  const btnH = 48;

  // [1] Faster / higher bounty path
  ctx.fillStyle = '#a42422';
  ctx.strokeStyle = '#ffe58f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(boxX + 12, btnY, btnW, btnH, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  ctx.font = '900 12.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(choice.riskTitle, boxX + 20, btnY + 20);
  ctx.fillStyle = '#ffe58f';
  ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText(choice.riskTag, boxX + 20, btnY + 38);

  // [2] Detour / cover path
  ctx.fillStyle = '#245c43';
  ctx.strokeStyle = '#b7e4c7';
  ctx.beginPath();
  ctx.roundRect(boxX + 220, btnY, btnW, btnH, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  ctx.font = '900 12.5px "Trebuchet MS", sans-serif';
  ctx.fillText(choice.safeTitle, boxX + 228, btnY + 20);
  ctx.fillStyle = '#b7e4c7';
  ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText(choice.safeTag, boxX + 228, btnY + 38);

  ctx.restore();
}
