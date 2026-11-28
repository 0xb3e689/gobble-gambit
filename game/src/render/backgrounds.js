// Layered autumn storybook backgrounds for Farmyard, Smokehouse Porch, and Harvest Kitchen.

import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, FINISH_DISTANCE } from '../engine/constants.js';
import { PALETTE, STAGE_THEMES, createVerticalGradient } from './palette.js';

export function drawStageBackground(ctx, stageKey, worldX, distance, time) {
  const theme = STAGE_THEMES[stageKey] ?? STAGE_THEMES.farmyard;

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

  drawGroundStrip(ctx, stageKey, worldX, theme);

  const remaining = FINISH_DISTANCE - distance;
  if (remaining < 175) {
    const doorX = Math.max(820, 340 + remaining * 7.5);
    drawFreedomDoor(ctx, doorX, time);
  }
}

function drawFarmyardBackdrop(ctx, worldX, theme, time) {
  // Warm harvest sun + gentle diagonal sunbeams
  const sunGrad = ctx.createRadialGradient(970, 160, 18, 970, 160, 165);
  sunGrad.addColorStop(0, '#fff7c7');
  sunGrad.addColorStop(0.45, 'rgba(247, 178, 103, 0.72)');
  sunGrad.addColorStop(1, 'rgba(247, 178, 103, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(970, 160, 165, 0, Math.PI * 2);
  ctx.fill();

  // Drifting warm autumn sunset clouds
  const cloudOffset = -((worldX * 0.08) % 520);
  ctx.fillStyle = 'rgba(255, 224, 178, 0.22)';
  for (let cx = cloudOffset + 60; cx < CANVAS_WIDTH + 220; cx += 520) {
    ctx.beginPath();
    ctx.ellipse(cx, 145, 72, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 42, 138, 48, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 44, 149, 44, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling autumn hills (far)
  ctx.fillStyle = theme.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS_WIDTH + 60; x += 60) {
    const h = Math.sin((x + worldX * 0.12) * 0.0045) * 42 + Math.cos((x + worldX * 0.12) * 0.002) * 26;
    ctx.lineTo(x, 424 + h);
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
    if ((Math.round(fx / 110) & 1) === 0) {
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

  // Crisp roof gable white trim + cupola weathervane
  ctx.strokeStyle = '#fdf3dc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(2, 74);
  ctx.lineTo(28, 22);
  ctx.lineTo(78, 3);
  ctx.lineTo(128, 22);
  ctx.lineTo(154, 74);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(78, 0);
  ctx.lineTo(78, -20);
  ctx.moveTo(68, -12);
  ctx.lineTo(88, -12);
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

  // Glowing hay-loft window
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
  ctx.fillStyle = '#ffefc2';
  ctx.beginPath();
  ctx.arc(1050, 128, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3e2014';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 92);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(CANVAS_WIDTH, 92);
  ctx.stroke();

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

  const pillarOffset = -((worldX * 0.5) % 320);
  for (let px = pillarOffset; px < CANVAS_WIDTH + 120; px += 320) {
    ctx.fillStyle = '#5c321c';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.fillRect(px, 92, 26, GROUND_Y - 92);
    ctx.strokeRect(px, 92, 26, GROUND_Y - 92);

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
  // Warm rustic Harvest Kitchen: textured terracotta brick upper wall
  ctx.fillStyle = '#6f3822';
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

  // Subtle brick mortar courses on upper wall
  const brickOffset = -((worldX * 0.35) % 64);
  ctx.strokeStyle = 'rgba(42, 18, 10, 0.24)';
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 8; row++) {
    const y = 84 + row * 26;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
    const rowShift = (row % 2) * 32;
    for (let x = brickOffset + rowShift; x < CANVAS_WIDTH + 64; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 26);
      ctx.stroke();
    }
  }

  // Cream subway-tiled backsplash band
  const tileOffset = -((worldX * 0.35) % 48);
  ctx.fillStyle = '#f2dec0';
  ctx.fillRect(0, 290, CANVAS_WIDTH, 165);
  ctx.strokeStyle = 'rgba(92, 50, 28, 0.22)';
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

  // Timber ceiling beam + iron cookware rail
  ctx.fillStyle = '#3d1f12';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 82);
  ctx.fillStyle = '#24130c';
  ctx.fillRect(0, 98, CANVAS_WIDTH, 6);

  const rackOffset = -((worldX * 0.46) % 390);
  for (let rx = rackOffset; rx < CANVAS_WIDTH + 210; rx += 390) {
    const sway = Math.sin(time * 2.1 + rx * 0.02) * 3;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;

    // 1. Copper skillet with long riveted handle
    const sx = rx + 58 + sway;
    ctx.fillStyle = '#6c3820';
    ctx.fillRect(sx - 5, 102, 10, 44);
    ctx.strokeRect(sx - 5, 102, 10, 44);
    ctx.fillStyle = '#d47a3e';
    ctx.beginPath();
    ctx.arc(sx, 166, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b45a28';
    ctx.beginPath();
    ctx.arc(sx, 166, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8c996';
    ctx.beginPath();
    ctx.arc(sx - 7, 159, 6, 0, Math.PI * 2);
    ctx.fill();

    // 2. Copper saucepan with side handle
    const px = rx + 120 - sway * 0.8;
    ctx.beginPath();
    ctx.moveTo(px, 102);
    ctx.lineTo(px, 134);
    ctx.stroke();
    ctx.fillStyle = '#c86b31';
    ctx.beginPath();
    ctx.roundRect(px - 22, 134, 44, 34, [4, 4, 12, 12]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f4b942';
    ctx.fillRect(px - 24, 132, 48, 7);
    ctx.strokeRect(px - 24, 132, 48, 7);

    // 3. Rustic autumn window with gingham valance + diagonal warm sunbeam
    const wx = rx + 190;
    // Diagonal sunlit shaft slanting into the kitchen
    ctx.fillStyle = 'rgba(255, 224, 145, 0.11)';
    ctx.beginPath();
    ctx.moveTo(wx, 118);
    ctx.lineTo(wx + 132, 118);
    ctx.lineTo(wx + 245, GROUND_Y);
    ctx.lineTo(wx + 85, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Window sky + autumn hill outside
    ctx.fillStyle = '#f4a243';
    ctx.fillRect(wx, 118, 132, 128);
    ctx.fillStyle = '#c4492d';
    ctx.beginPath();
    ctx.arc(wx + 38, 228, 36, Math.PI, 0);
    ctx.arc(wx + 98, 232, 32, Math.PI, 0);
    ctx.fill();
    // Red gingham curtain valance
    ctx.fillStyle = '#a42422';
    ctx.fillRect(wx, 118, 132, 30);
    ctx.fillStyle = '#fdf3dc';
    for (let cx = wx + 8; cx < wx + 124; cx += 22) {
      ctx.fillRect(cx, 118, 10, 30);
    }
    ctx.strokeStyle = '#3d1f12';
    ctx.lineWidth = 6;
    ctx.strokeRect(wx, 118, 132, 128);
    ctx.beginPath();
    ctx.moveTo(wx + 66, 118);
    ctx.lineTo(wx + 66, 246);
    ctx.moveTo(wx, 182);
    ctx.lineTo(wx + 132, 182);
    ctx.stroke();

    // Spice shelf + jars below window
    ctx.fillStyle = '#5c311b';
    ctx.fillRect(wx - 10, 266, 152, 12);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(wx - 10, 266, 152, 12);
    const jarColors = ['#e06d24', '#3a7d5c', '#f4b942'];
    jarColors.forEach((col, idx) => {
      const jx = wx + 16 + idx * 42;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(jx, 246, 20, 20, 4);
      ctx.fill();
      ctx.stroke();
    });
  }

  // Wainscoting wooden cabinets & butcher-block counter trim
  ctx.fillStyle = '#5c311b';
  ctx.fillRect(0, 455, CANVAS_WIDTH, GROUND_Y - 455);
  ctx.fillStyle = '#c88c52';
  ctx.fillRect(0, 448, CANVAS_WIDTH, 15);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 448, CANVAS_WIDTH, 15);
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

  const step = stageKey === 'kitchen' ? 72 : 96;
  const offset = -(worldX % step);
  for (let gx = offset; gx < CANVAS_WIDTH + step; gx += step) {
    if (stageKey === 'kitchen') {
      ctx.fillStyle = 'rgba(253, 243, 220, 0.24)';
      ctx.fillRect(gx, GROUND_Y + 24, step * 0.5, 42);
      ctx.fillRect(gx + step * 0.5, GROUND_Y + 66, step * 0.5, 42);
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
  const pulse = 0.86 + Math.sin(time * 5) * 0.14;
  const glow = ctx.createRadialGradient(58, -110, 18, 58, -110, 190);
  glow.addColorStop(0, `rgba(255, 246, 188, ${0.95 * pulse})`);
  glow.addColorStop(1, 'rgba(255, 210, 96, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(58, -110, 190, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff6cc';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(0, -214, 116, 214, [58, 58, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2d6a4f';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-8, -252, 132, 30, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fffaf0';
  ctx.font = '900 16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM DOOR!', 58, -231);
  ctx.restore();
}
