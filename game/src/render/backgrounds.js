// Layered autumn storybook backgrounds for Farmyard, Smokehouse Porch, and Harvest Kitchen.

import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, FINISH_DISTANCE } from '../engine/constants.js';
import { PALETTE, STAGE_THEMES, createVerticalGradient } from './palette.js';

export function drawStageBackground(ctx, stageKey, worldX, distance, time) {
  const theme = STAGE_THEMES[stageKey] ?? STAGE_THEMES.farmyard;

  // Sky or kitchen wall backdrop
  const skyGrad = createVerticalGradient(ctx, 0, 0, GROUND_Y, [
    [0, theme.skyTop],
    [0.55, theme.skyMid],
    [1, theme.skyBottom],
  ]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

  if (stageKey === 'kitchen') {
    drawKitchenInterior(ctx, worldX, time);
  } else if (stageKey === 'porch') {
    drawPorchBackdrop(ctx, worldX, theme, time);
  } else {
    drawFarmyardBackdrop(ctx, worldX, theme, time);
  }

  // Ground / floor plank strip
  drawGroundStrip(ctx, stageKey, worldX, theme);

  // Freedom Barn Door approaching at finish distance
  const remaining = FINISH_DISTANCE - distance;
  if (remaining < 160) {
    const doorX = 340 + remaining * 7.5;
    drawFreedomDoor(ctx, doorX, time);
  }
}

function drawFarmyardBackdrop(ctx, worldX, theme, time) {
  // Warm harvest sun
  const sunGrad = ctx.createRadialGradient(960, 155, 16, 960, 155, 150);
  sunGrad.addColorStop(0, '#fff4bd');
  sunGrad.addColorStop(0.45, 'rgba(247, 178, 103, 0.72)');
  sunGrad.addColorStop(1, 'rgba(247, 178, 103, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(960, 155, 150, 0, Math.PI * 2);
  ctx.fill();

  // Rolling autumn hills (far)
  ctx.fillStyle = theme.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS_WIDTH + 60; x += 60) {
    const h = Math.sin((x + worldX * 0.12) * 0.0045) * 44 + Math.cos((x + worldX * 0.12) * 0.002) * 28;
    ctx.lineTo(x, 420 + h);
  }
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Iconic Red Barn + Silo in parallax (grounded on the harvest hill)
  const barnOffset = -((worldX * 0.22) % 920);
  for (let bx = barnOffset + 120; bx < CANVAS_WIDTH + 300; bx += 920) {
    drawBarnSilhouette(ctx, bx, 405);
  }

  // Midground autumn trees + pumpkins
  const treeOffset = -((worldX * 0.42) % 340);
  for (let tx = treeOffset - 80; tx < CANVAS_WIDTH + 180; tx += 340) {
    drawAutumnTree(ctx, tx, GROUND_Y - 12, (Math.floor((tx + worldX * 0.42) / 340) & 1) === 0);
  }

  // Wooden rail fence
  const fenceOffset = -((worldX * 0.65) % 110);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#8b5730';
  ctx.fillRect(0, GROUND_Y - 64, CANVAS_WIDTH, 10);
  ctx.fillRect(0, GROUND_Y - 36, CANVAS_WIDTH, 10);
  for (let fx = fenceOffset; fx < CANVAS_WIDTH + 40; fx += 110) {
    ctx.fillStyle = '#6f4222';
    ctx.fillRect(fx, GROUND_Y - 82, 16, 82);
    ctx.strokeRect(fx, GROUND_Y - 82, 16, 82);
    // Occasional pumpkin beside post
    if (((Math.round(fx / 110)) & 1) === 0) {
      drawPumpkin(ctx, fx + 44, GROUND_Y - 18, 17, time);
    }
  }
}

function drawBarnSilhouette(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Silo
  ctx.fillStyle = '#c4a987';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(148, 22, 46, 150);
  ctx.strokeRect(148, 22, 46, 150);
  ctx.fillStyle = '#8c3329';
  ctx.beginPath();
  ctx.arc(171, 22, 23, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Barn body
  ctx.fillStyle = '#9b2226';
  ctx.beginPath();
  ctx.moveTo(0, 74);
  ctx.lineTo(28, 20);
  ctx.lineTo(78, 0);
  ctx.lineTo(128, 20);
  ctx.lineTo(156, 74);
  ctx.lineTo(156, 172);
  ctx.lineTo(0, 172);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White cross-braced barn doors
  ctx.fillStyle = '#fdf3dc';
  ctx.fillRect(46, 98, 64, 74);
  ctx.strokeRect(46, 98, 64, 74);
  ctx.beginPath();
  ctx.moveTo(46, 98);
  ctx.lineTo(110, 172);
  ctx.moveTo(110, 98);
  ctx.lineTo(46, 172);
  ctx.stroke();

  // Loft window
  ctx.fillStyle = '#ffdf88';
  ctx.fillRect(62, 34, 32, 28);
  ctx.strokeRect(62, 34, 32, 28);
  ctx.restore();
}

function drawAutumnTree(ctx, x, groundY, tall) {
  ctx.save();
  ctx.translate(x, groundY);
  const h = tall ? 185 : 145;
  ctx.fillStyle = '#4e2b18';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(-10, -h * 0.58, 20, h * 0.58);
  ctx.strokeRect(-10, -h * 0.58, 20, h * 0.58);

  const puffs = tall
    ? [
        { cx: -34, cy: -h * 0.6, r: 36 },
        { cx: 34, cy: -h * 0.6, r: 38 },
        { cx: 0, cy: -h * 0.76, r: 52 },
      ]
    : [
        { cx: -30, cy: -h * 0.6, r: 30 },
        { cx: 30, cy: -h * 0.6, r: 30 },
        { cx: 0, cy: -h * 0.75, r: 44 },
      ];

  // Outer ink outline first, then clean unlined foliage fill for crisp storybook silhouette
  ctx.fillStyle = PALETTE.ink;
  for (const p of puffs) {
    ctx.beginPath();
    ctx.arc(p.cx, p.cy, p.r + 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = tall ? '#d95d1e' : '#e89b2d';
  for (const p of puffs) {
    ctx.beginPath();
    ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunlit crown highlight
  ctx.fillStyle = tall ? '#f28b30' : '#f7c552';
  ctx.beginPath();
  ctx.arc(-6, -h * 0.82, tall ? 26 : 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPumpkin(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e56b1f';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(-r * 0.45, 0, r * 0.72, r * 0.86, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.45, 0, r * 0.72, r * 0.86, 0, 0, Math.PI * 2);
  ctx.ellipse(0, 0, r * 0.78, r * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3d6b35';
  ctx.fillRect(-3, -r - 6, 6, 9);
  ctx.restore();
}

function drawPorchBackdrop(ctx, worldX, theme, time) {
  // Dusk moon & timber porch pillars with swinging warm lanterns
  ctx.fillStyle = '#ffefc2';
  ctx.beginPath();
  ctx.arc(1050, 128, 42, 0, Math.PI * 2);
  ctx.fill();

  // Porch roof beams
  ctx.fillStyle = '#3e2014';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 92);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(CANVAS_WIDTH, 92);
  ctx.stroke();

  // Clapboard smokehouse siding in back
  ctx.fillStyle = theme.hillNear;
  ctx.fillRect(0, 250, CANVAS_WIDTH, GROUND_Y - 250);
  ctx.strokeStyle = 'rgba(36, 19, 12, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 278; y < GROUND_Y; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }

  // Porch pillars & glowing lanterns
  const pillarOffset = -((worldX * 0.5) % 320);
  for (let px = pillarOffset; px < CANVAS_WIDTH + 120; px += 320) {
    ctx.fillStyle = '#5c321c';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(px, 92, 26, GROUND_Y - 92);
    ctx.strokeRect(px, 92, 26, GROUND_Y - 92);

    // Hanging lantern
    const swing = Math.sin(time * 2.4 + px * 0.01) * 4;
    const lx = px + 160 + swing;
    const ly = 148;
    ctx.beginPath();
    ctx.moveTo(px + 160, 92);
    ctx.lineTo(lx, ly - 16);
    ctx.stroke();

    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 68);
    glow.addColorStop(0, 'rgba(255, 224, 118, 0.85)');
    glow.addColorStop(1, 'rgba(255, 160, 50, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffe58f';
    ctx.fillRect(lx - 11, ly - 14, 22, 28);
    ctx.strokeRect(lx - 11, ly - 14, 22, 28);
  }
}

function drawKitchenInterior(ctx, worldX, time) {
  // Warm rustic Harvest Kitchen: brick wall, backsplash tiles, hanging copper pots, glowing window
  ctx.fillStyle = '#733c26';
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

  // Tiled cream backsplash band
  const tileOffset = -((worldX * 0.35) % 48);
  ctx.fillStyle = '#f2dec0';
  ctx.fillRect(0, 290, CANVAS_WIDTH, 165);
  ctx.strokeStyle = 'rgba(92, 50, 28, 0.25)';
  ctx.lineWidth = 1.5;
  for (let x = tileOffset; x < CANVAS_WIDTH + 48; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 290);
    ctx.lineTo(x, 455);
    ctx.stroke();
  }
  for (let y = 290; y <= 455; y += 41) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }

  // Timber ceiling beam + hanging copper cookware rack
  ctx.fillStyle = '#3d1f12';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 76);
  const rackOffset = -((worldX * 0.48) % 360);
  for (let rx = rackOffset; rx < CANVAS_WIDTH + 180; rx += 360) {
    // Copper skillet
    const sway = Math.sin(time * 2 + rx * 0.02) * 3;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rx + 60, 76);
    ctx.lineTo(rx + 60 + sway, 134);
    ctx.stroke();
    ctx.fillStyle = '#d47a3e';
    ctx.beginPath();
    ctx.arc(rx + 60 + sway, 160, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f3b27a';
    ctx.beginPath();
    ctx.arc(rx + 54 + sway, 154, 10, 0, Math.PI * 2);
    ctx.fill();

    // Kitchen window showing autumn sunset outside
    const wx = rx + 175;
    ctx.fillStyle = '#f4a243';
    ctx.fillRect(wx, 118, 128, 126);
    ctx.fillStyle = '#a42422';
    ctx.fillRect(wx, 118, 128, 38);
    ctx.strokeStyle = '#3d1f12';
    ctx.lineWidth = 6;
    ctx.strokeRect(wx, 118, 128, 126);
    ctx.beginPath();
    ctx.moveTo(wx + 64, 118);
    ctx.lineTo(wx + 64, 244);
    ctx.moveTo(wx, 181);
    ctx.lineTo(wx + 128, 181);
    ctx.stroke();
  }

  // Wainscoting wooden cabinets at bottom
  ctx.fillStyle = '#5c311b';
  ctx.fillRect(0, 455, CANVAS_WIDTH, GROUND_Y - 455);
  ctx.fillStyle = '#b97b45';
  ctx.fillRect(0, 448, CANVAS_WIDTH, 14);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 448, CANVAS_WIDTH, 14);
}

function drawGroundStrip(ctx, stageKey, worldX, theme) {
  ctx.fillStyle = theme.groundBody;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

  ctx.fillStyle = theme.groundTop;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 22);

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.stroke();

  // Scrolling ground detail (kitchen checkered tiles or dirt/straw dashes)
  const step = stageKey === 'kitchen' ? 72 : 96;
  const offset = -(worldX % step);
  for (let gx = offset; gx < CANVAS_WIDTH + step; gx += step) {
    if (stageKey === 'kitchen') {
      ctx.fillStyle = 'rgba(253, 243, 220, 0.22)';
      ctx.fillRect(gx, GROUND_Y + 26, step * 0.5, 42);
      ctx.fillRect(gx + step * 0.5, GROUND_Y + 68, step * 0.5, 42);
    } else {
      ctx.fillStyle = 'rgba(36, 19, 12, 0.28)';
      ctx.fillRect(gx, GROUND_Y + 34, 46, 8);
      ctx.fillRect(gx + 34, GROUND_Y + 72, 32, 7);
    }
  }
}

function drawFreedomDoor(ctx, x, time) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  const pulse = 0.85 + Math.sin(time * 5) * 0.15;
  const glow = ctx.createRadialGradient(55, -110, 15, 55, -110, 170);
  glow.addColorStop(0, `rgba(255, 244, 184, ${0.95 * pulse})`);
  glow.addColorStop(1, 'rgba(255, 210, 96, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(55, -110, 170, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff5cc';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(0, -210, 110, 210, [55, 55, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2d6a4f';
  ctx.font = '900 18px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM!', 55, -222);
  ctx.restore();
}
