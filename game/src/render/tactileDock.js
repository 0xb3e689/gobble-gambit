// Tactile bottom Escape Instrument Dock, Character Portrait Bark, Analog Alert Dial, Hazard Radar, Checklist, & Live Gambit Card.

import { CANVAS_WIDTH, CANVAS_HEIGHT, PHYSICS } from '../engine/constants.js';
import { PALETTE } from './palette.js';

export function drawTactileEscapeDock(ctx, state) {
  ctx.save();
  const dockY = CANVAS_HEIGHT - 86;
  const dockH = 74;

  // Walnut & brass unified bottom instrument console
  const dockGrad = ctx.createLinearGradient(0, dockY, 0, dockY + dockH);
  dockGrad.addColorStop(0, 'rgba(42, 22, 13, 0.94)');
  dockGrad.addColorStop(1, 'rgba(24, 12, 7, 0.97)');
  ctx.fillStyle = dockGrad;
  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(18, dockY, CANVAS_WIDTH - 36, dockH, 16);
  ctx.fill();
  ctx.stroke();

  // 1. Named Character Portrait Bark (Left: x 30..366)
  drawCharacterBark(ctx, 30, dockY + 8, 336, 58, state);

  // 2. Analog Farmer Suspicion / Stealth Dial (Center-Left: x 380..548)
  drawAlertDial(ctx, 464, dockY + 56, state);

  // 3. Feather Dash & Controls Readout (Center: x 562..874)
  drawDashAndControlsPanel(ctx, 562, dockY + 9, 312, 56, state);

  // 4. Proximity Hazard Radar Lamps (Right: x 888..1248)
  drawHazardRadar(ctx, 888, dockY + 9, 360, 56, state);

  ctx.restore();
}

function drawCharacterBark(ctx, x, y, w, h, state) {
  const bark = state.objectives.bark;
  const isSearch = state.farmer.state === 'SUSPICIOUS' || state.turkey.hidden;
  const speaker = bark && bark.timer > 0 ? bark.speaker : isSearch ? 'JEB' : 'JEB';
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

  // Mini illustrated portrait circle
  const px = x + 30;
  const py = y + 29;
  ctx.fillStyle = speaker === 'TOM' ? '#3a7d5c' : mood === 'search' ? '#d98218' : '#a42422';
  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(px, py, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (speaker === 'TOM') {
    // Mini Tom the Turkey portrait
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
  } else {
    // Mini Farmer Jeb portrait (hat + face + mustache)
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

  // Name tag & comic quote
  ctx.fillStyle = '#f4b942';
  ctx.font = '900 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(speaker === 'TOM' ? 'TOM THE TURKEY' : 'FARMER JEB', x + 60, y + 20);

  ctx.fillStyle = '#fdf3dc';
  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.fillText(`"${line}"`, x + 60, y + 42);
  ctx.restore();
}

function drawAlertDial(ctx, cx, cy, state) {
  ctx.save();
  const r = 34;

  // Dial arc segments: Green (Hidden/Patrol) -> Amber (? Search) -> Red (! Chase)
  const segments = [
    { a0: Math.PI, a1: Math.PI * 1.33, col: '#3a7d5c' },
    { a0: Math.PI * 1.33, a1: Math.PI * 1.66, col: '#e78b33' },
    { a0: Math.PI * 1.66, a1: Math.PI * 2, col: '#d62828' },
  ];
  for (const s of segments) {
    ctx.strokeStyle = s.col;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy, r, s.a0, s.a1);
    ctx.stroke();
  }

  // Needle mapped to farmer suspicion (0..1)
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
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();

  // Status caption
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
  ctx.font = '700 11px "Trebuchet MS", sans-serif';
  ctx.fillText('[A/D] Move · [W/Space] Flutter · [S] Hide · [P] Pause', x + 12, y + 50);
  ctx.restore();
}

function drawHazardRadar(ctx, x, y, w, h, state) {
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
  let coverNear = false;
  for (const obs of state.obstacles) {
    const dx = obs.x - state.turkey.x;
    if (dx > -90 && dx < 620) {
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
    { label: 'CARVING KNIFE', active: knifeNear, onCol: '#e63946', textCol: '#fff8e7' },
    { label: state.turkey.hidden ? 'HIDDEN ✓' : 'COVER [S]', active: coverNear || state.turkey.hidden, onCol: '#2d6a4f', textCol: '#d8f3dc' },
  ];

  const lampW = 106;
  lamps.forEach((lamp, i) => {
    const lx = x + 12 + i * 114;
    const ly = y + 25;
    ctx.fillStyle = lamp.active ? lamp.onCol : 'rgba(74, 42, 24, 0.65)';
    ctx.strokeStyle = lamp.active ? '#ffe58f' : 'rgba(244, 185, 66, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(lx, ly, lampW, 24, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = lamp.active ? lamp.textCol : '#a6876a';
    ctx.font = '900 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lamp.label, lx + lampW / 2, ly + 16);
  });
  ctx.restore();
}

export function drawEscapeChecklist(ctx, state) {
  ctx.save();
  const cardW = 248;
  const cardX = CANVAS_WIDTH - cardW - 22;
  const cardY = 96;
  const cardH = 88;

  ctx.fillStyle = 'rgba(35, 18, 11, 0.80)';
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
    ctx.font = `${obj.done ? '900' : '700'} 12px "Trebuchet MS", sans-serif`;
    ctx.fillText(`${obj.done ? '☑' : '☐'} ${obj.label}`, cardX + 12, ry);
  });
  ctx.restore();
}

export function drawLiveGambitBanner(ctx, state) {
  const choice = state.liveGambit;
  if (!choice) return;

  ctx.save();
  const boxW = 540;
  const boxH = 88;
  const boxX = 24;
  const boxY = 96;

  ctx.fillStyle = 'rgba(35, 18, 11, 0.90)';
  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 14);
  ctx.fill();
  ctx.stroke();

  // Header + diegetic YOUR CALL pill + countdown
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

  // Two crisp side-by-side decision buttons ([1] Risk vs [2] Safe)
  const btnW = 248;
  const btnY = boxY + 30;
  const btnH = 48;

  // [1] RISK
  ctx.fillStyle = '#a42422';
  ctx.strokeStyle = '#ffe58f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(boxX + 14, btnY, btnW, btnH, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(choice.riskTitle, boxX + 24, btnY + 20);
  ctx.fillStyle = '#ffe58f';
  ctx.font = '800 11px "Trebuchet MS", sans-serif';
  ctx.fillText(choice.riskTag, boxX + 24, btnY + 38);

  // [2] SAFE
  ctx.fillStyle = '#245c43';
  ctx.strokeStyle = '#b7e4c7';
  ctx.beginPath();
  ctx.roundRect(boxX + 276, btnY, btnW, btnH, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.fillText(choice.safeTitle, boxX + 286, btnY + 20);
  ctx.fillStyle = '#b7e4c7';
  ctx.font = '800 11px "Trebuchet MS", sans-serif';
  ctx.fillText(choice.safeTag, boxX + 286, btnY + 38);

  ctx.restore();
}
