// 2.5D Painterly storybook backgrounds with perspective floors, volumetric sunbeams, & dynamic oven firelight bloom.

import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, FINISH_DISTANCE } from '../engine/constants.js';
import { PALETTE, STAGE_THEMES, createVerticalGradient } from './palette.js';

export function drawStageBackground(ctx, stageKey, worldX, distance, time) {
  const theme = STAGE_THEMES[stageKey] ?? STAGE_THEMES.farmyard;

  const skyGrad = createVerticalGradient(ctx, 0, 0, GROUND_Y, [
    [0, theme.skyTop],
    [0.52, theme.skyMid],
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

  drawPerspectiveFloor(ctx, stageKey, worldX, theme);

  const remaining = FINISH_DISTANCE - distance;
  if (remaining < 175) {
    const doorX = Math.max(820, 340 + remaining * 7.5);
    drawFreedomDoor(ctx, doorX, time);
  }
}

export function drawAtmosphericLighting(ctx, obstacles, stageKey, time) {
  ctx.save();
  // Real-time additive oven firelight glow bathing nearby floor, furniture, and characters!
  ctx.globalCompositeOperation = 'lighter';
  for (const obs of obstacles) {
    if (obs.type === 'oven') {
      const flicker = 0.88 + Math.sin(time * 16 + obs.heatPhase) * 0.12;
      const cx = obs.x + obs.w * 0.5;
      const cy = obs.y + 74;
      const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, 240);
      halo.addColorStop(0, `rgba(255, 166, 62, ${0.34 * flicker})`);
      halo.addColorStop(0.45, `rgba(255, 102, 28, ${0.16 * flicker})`);
      halo.addColorStop(1, 'rgba(255, 80, 18, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 240, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.type === 'table') {
      // Warm candlelight halo above banquet table
      const cx = obs.x + obs.w - 30;
      const cy = obs.y - 26;
      const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 72);
      halo.addColorStop(0, 'rgba(255, 224, 120, 0.28)');
      halo.addColorStop(1, 'rgba(255, 180, 60, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 72, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Subtle warm cinematic corner vignette for depth without darkening HUD
  ctx.save();
  const vig = ctx.createRadialGradient(
    CANVAS_WIDTH * 0.5,
    CANVAS_HEIGHT * 0.48,
    CANVAS_WIDTH * 0.36,
    CANVAS_WIDTH * 0.5,
    CANVAS_HEIGHT * 0.5,
    CANVAS_WIDTH * 0.68,
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, stageKey === 'kitchen' ? 'rgba(24, 10, 5, 0.28)' : 'rgba(28, 12, 8, 0.22)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.restore();
}

function drawFarmyardBackdrop(ctx, worldX, theme, time) {
  // Golden harvest sun with volumetric diagonal crepuscular rays
  const sunX = 970;
  const sunY = 160;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 195);
  sunGrad.addColorStop(0, '#fff9d6');
  sunGrad.addColorStop(0.38, 'rgba(255, 196, 112, 0.72)');
  sunGrad.addColorStop(1, 'rgba(247, 178, 103, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 195, 0, Math.PI * 2);
  ctx.fill();

  // Soft sunlit sky rays
  ctx.save();
  ctx.fillStyle = 'rgba(255, 232, 168, 0.08)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(sunX - 20 + i * 18, sunY);
    ctx.lineTo(sunX - 380 + i * 190, GROUND_Y);
    ctx.lineTo(sunX - 270 + i * 190, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Layered autumn sunset clouds with warm underside highlight
  const cloudOffset = -((worldX * 0.08) % 520);
  for (let cx = cloudOffset + 60; cx < CANVAS_WIDTH + 220; cx += 520) {
    ctx.fillStyle = 'rgba(255, 214, 165, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, 145, 76, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, 138, 50, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 46, 149, 46, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 244, 210, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx + 12, 152, 62, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far misty mountain/hill ridge + nearer sunlit autumn hill
  ctx.fillStyle = '#642c2a';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS_WIDTH + 60; x += 60) {
    const h = Math.sin((x + worldX * 0.07) * 0.0035) * 48 + Math.cos((x + worldX * 0.07) * 0.0018) * 28;
    ctx.lineTo(x, 386 + h);
  }
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  const hillGrad = createVerticalGradient(ctx, 0, 395, GROUND_Y, [
    [0, '#a64d2b'],
    [1, '#6f2e1f'],
  ]);
  ctx.fillStyle = hillGrad;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS_WIDTH + 60; x += 60) {
    const h = Math.sin((x + worldX * 0.14) * 0.0046) * 34 + Math.cos((x + worldX * 0.14) * 0.0022) * 22;
    ctx.lineTo(x, 434 + h);
  }
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Grounded 2.5D Red Barn + Silo in parallax
  const barnOffset = -((worldX * 0.22) % 920);
  for (let bx = barnOffset + 120; bx < CANVAS_WIDTH + 300; bx += 920) {
    drawBarnSilhouette(ctx, bx, 398);
  }

  // Midground painterly autumn oaks + pumpkins
  const treeOffset = -((worldX * 0.42) % 340);
  for (let tx = treeOffset - 80; tx < CANVAS_WIDTH + 180; tx += 340) {
    drawAutumnTree(ctx, tx, GROUND_Y - 12, (Math.floor((tx + worldX * 0.42) / 340) & 1) === 0);
  }

  // Wooden rail fence with sunlit bevels
  const fenceOffset = -((worldX * 0.65) % 110);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#9a6235';
  ctx.fillRect(0, GROUND_Y - 64, CANVAS_WIDTH, 11);
  ctx.fillRect(0, GROUND_Y - 36, CANVAS_WIDTH, 11);
  ctx.fillStyle = '#b97e48';
  ctx.fillRect(0, GROUND_Y - 64, CANVAS_WIDTH, 3);
  ctx.fillRect(0, GROUND_Y - 36, CANVAS_WIDTH, 3);
  for (let fx = fenceOffset; fx < CANVAS_WIDTH + 40; fx += 110) {
    ctx.fillStyle = '#6f4222';
    ctx.fillRect(fx, GROUND_Y - 82, 16, 82);
    ctx.fillStyle = '#8b5730';
    ctx.fillRect(fx + 2, GROUND_Y - 80, 5, 78);
    ctx.strokeRect(fx, GROUND_Y - 82, 16, 82);
    if ((Math.round(fx / 110) & 1) === 0) {
      drawPumpkin(ctx, fx + 44, GROUND_Y - 18, 17, time);
    }
  }
}

function drawBarnSilhouette(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Silo with cylindrical shading
  const siloGrad = ctx.createLinearGradient(148, 0, 194, 0);
  siloGrad.addColorStop(0, '#a68b6b');
  siloGrad.addColorStop(0.35, '#dfcaa8');
  siloGrad.addColorStop(1, '#8c7255');
  ctx.fillStyle = siloGrad;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(148, 22, 46, 150);
  ctx.strokeRect(148, 22, 46, 150);
  ctx.fillStyle = '#8c3329';
  ctx.beginPath();
  ctx.arc(171, 22, 23, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Barn 2.5D shaded side wing
  ctx.fillStyle = '#73181b';
  ctx.fillRect(138, 72, 18, 100);
  ctx.strokeRect(138, 72, 18, 100);

  // Barn front wall with warm sunset gradient
  const barnGrad = createVerticalGradient(ctx, 0, 0, 172, [
    [0, '#b52a2d'],
    [1, '#851b1e'],
  ]);
  ctx.fillStyle = barnGrad;
  ctx.beginPath();
  ctx.moveTo(0, 74);
  ctx.lineTo(28, 20);
  ctx.lineTo(74, 0);
  ctx.lineTo(120, 20);
  ctx.lineTo(146, 74);
  ctx.lineTo(146, 172);
  ctx.lineTo(0, 172);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#fdf3dc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(2, 74);
  ctx.lineTo(28, 22);
  ctx.lineTo(74, 3);
  ctx.lineTo(120, 22);
  ctx.lineTo(144, 74);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(74, 0);
  ctx.lineTo(74, -20);
  ctx.moveTo(64, -12);
  ctx.lineTo(84, -12);
  ctx.stroke();

  // White cross-braced barn doors
  ctx.fillStyle = '#fdf3dc';
  ctx.fillRect(42, 98, 62, 74);
  ctx.strokeRect(42, 98, 62, 74);
  ctx.beginPath();
  ctx.moveTo(42, 98);
  ctx.lineTo(104, 172);
  ctx.moveTo(104, 98);
  ctx.lineTo(42, 172);
  ctx.stroke();

  // Glowing hay-loft window
  ctx.fillStyle = '#ffe58f';
  ctx.fillRect(58, 34, 30, 28);
  ctx.strokeRect(58, 34, 30, 28);
  ctx.restore();
}

function drawAutumnTree(ctx, x, groundY, tall) {
  ctx.save();
  ctx.translate(x, groundY);
  const h = tall ? 188 : 148;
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

  // Deep shadow underside
  ctx.fillStyle = tall ? '#a63a14' : '#b86c1b';
  for (const p of puffs) {
    ctx.beginPath();
    ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mid warm foliage offset toward the harvest sun
  ctx.fillStyle = tall ? '#d95d1e' : '#e89b2d';
  for (const p of puffs) {
    ctx.beginPath();
    ctx.arc(p.cx + 3, p.cy - 4, p.r * 0.88, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunlit crown rim
  ctx.fillStyle = tall ? '#f79c3c' : '#fbd062';
  ctx.beginPath();
  ctx.arc(6, -h * 0.84, tall ? 24 : 19, 0, Math.PI * 2);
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
  ctx.fillStyle = '#f69c46';
  ctx.beginPath();
  ctx.ellipse(3, -3, r * 0.25, r * 0.48, 0.2, 0, Math.PI * 2);
  ctx.fill();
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

    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 84);
    glow.addColorStop(0, 'rgba(255, 224, 118, 0.88)');
    glow.addColorStop(1, 'rgba(255, 160, 50, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 84, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffe58f';
    ctx.fillRect(lx - 11, ly - 14, 22, 28);
    ctx.strokeRect(lx - 11, ly - 14, 22, 28);
  }
}

function drawKitchenInterior(ctx, worldX, time) {
  // Warm terracotta brickwork wall with subtle ambient shadow gradient
  const wallGrad = createVerticalGradient(ctx, 0, 0, 290, [
    [0, '#5a2b19'],
    [1, '#7c3f26'],
  ]);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 290);

  const brickOffset = -((worldX * 0.35) % 64);
  ctx.strokeStyle = 'rgba(38, 16, 8, 0.28)';
  ctx.lineWidth = 1.6;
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

  // Cream glossy subway-tiled backsplash with subtle top under-shadow
  const tileGrad = createVerticalGradient(ctx, 0, 290, 455, [
    [0, '#e3caa6'],
    [0.18, '#f6e6cb'],
    [1, '#ecd6b4'],
  ]);
  ctx.fillStyle = tileGrad;
  ctx.fillRect(0, 290, CANVAS_WIDTH, 165);
  const tileOffset = -((worldX * 0.35) % 48);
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
  ctx.fillStyle = '#361a0f';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 82);
  ctx.fillStyle = '#24130c';
  ctx.fillRect(0, 98, CANVAS_WIDTH, 6);

  const rackOffset = -((worldX * 0.46) % 390);
  for (let rx = rackOffset; rx < CANVAS_WIDTH + 210; rx += 390) {
    const sway = Math.sin(time * 2.1 + rx * 0.02) * 3;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;

    // 1. Copper skillet with metallic gradient & riveted handle
    const sx = rx + 58 + sway;
    ctx.fillStyle = '#6c3820';
    ctx.fillRect(sx - 5, 102, 10, 44);
    ctx.strokeRect(sx - 5, 102, 10, 44);
    const panGrad = ctx.createRadialGradient(sx - 8, 158, 4, sx, 166, 28);
    panGrad.addColorStop(0, '#f8c996');
    panGrad.addColorStop(0.5, '#d47a3e');
    panGrad.addColorStop(1, '#8c401b');
    ctx.fillStyle = panGrad;
    ctx.beginPath();
    ctx.arc(sx, 166, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 2. Copper saucepan + hanging dried herbs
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

    // 3. Autumn window with gingham curtains + volumetric golden sunbeam
    const wx = rx + 190;
    const beamGrad = createVerticalGradient(ctx, wx, 118, GROUND_Y, [
      [0, 'rgba(255, 224, 145, 0.17)'],
      [1, 'rgba(255, 200, 110, 0.03)'],
    ]);
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(wx, 118);
    ctx.lineTo(wx + 132, 118);
    ctx.lineTo(wx + 260, GROUND_Y);
    ctx.lineTo(wx + 92, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f4a243';
    ctx.fillRect(wx, 118, 132, 128);
    ctx.fillStyle = '#c4492d';
    ctx.beginPath();
    ctx.arc(wx + 38, 228, 36, Math.PI, 0);
    ctx.arc(wx + 98, 232, 32, Math.PI, 0);
    ctx.fill();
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

    // Spice shelf + labeled harvest jars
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

  // Wainscoting wooden cabinets with recessed panel molding & butcher-block ledge
  const cabGrad = createVerticalGradient(ctx, 0, 455, GROUND_Y, [
    [0, '#69371e'],
    [1, '#472211'],
  ]);
  ctx.fillStyle = cabGrad;
  ctx.fillRect(0, 455, CANVAS_WIDTH, GROUND_Y - 455);

  const panelOffset = -((worldX * 0.46) % 130);
  ctx.strokeStyle = 'rgba(35, 16, 8, 0.45)';
  ctx.lineWidth = 2.5;
  for (let cx = panelOffset; cx < CANVAS_WIDTH + 130; cx += 130) {
    ctx.strokeRect(cx + 12, 474, 106, 94);
    ctx.fillStyle = '#f4b942';
    ctx.beginPath();
    ctx.arc(cx + 65, 492, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2.5D Butcher-block counter overhang + shadow
  ctx.fillStyle = '#d49a5f';
  ctx.fillRect(0, 444, CANVAS_WIDTH, 16);
  ctx.fillStyle = '#b1743e';
  ctx.fillRect(0, 456, CANVAS_WIDTH, 6);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 444, CANVAS_WIDTH, 18);
}

function drawPerspectiveFloor(ctx, stageKey, worldX, theme) {
  const floorTop = GROUND_Y - 14; // 2.5D receding top plane so characters stand ON the floor with real depth!
  const floorH = CANVAS_HEIGHT - floorTop;

  // Base floor gradient (darker near back molding, warmer near foreground)
  const floorGrad = createVerticalGradient(ctx, 0, floorTop, CANVAS_HEIGHT, [
    [0, stageKey === 'kitchen' ? '#7c4c2a' : '#633c1e'],
    [0.35, stageKey === 'kitchen' ? '#9e663b' : '#7b4d26'],
    [1, stageKey === 'kitchen' ? '#583219' : '#4a2c15'],
  ]);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorTop, CANVAS_WIDTH, floorH);

  if (stageKey === 'kitchen') {
    // 2.5D receding perspective checkered tiles (3 depth bands!)
    const bands = [
      { y0: floorTop, y1: floorTop + 26, tileW: 66, skew: 10 },
      { y0: floorTop + 26, y1: floorTop + 62, tileW: 78, skew: 16 },
      { y0: floorTop + 62, y1: CANVAS_HEIGHT, tileW: 94, skew: 24 },
    ];
    bands.forEach((b, rowIdx) => {
      const offset = -((worldX * (1 + rowIdx * 0.14)) % (b.tileW * 2));
      for (let gx = offset - b.tileW * 2; gx < CANVAS_WIDTH + b.tileW * 2; gx += b.tileW) {
        const isLight = (Math.floor((gx - offset) / b.tileW) + rowIdx) % 2 === 0;
        ctx.fillStyle = isLight ? 'rgba(253, 240, 213, 0.34)' : 'rgba(62, 30, 14, 0.28)';
        ctx.beginPath();
        ctx.moveTo(gx, b.y0);
        ctx.lineTo(gx + b.tileW, b.y0);
        ctx.lineTo(gx + b.tileW + b.skew, b.y1);
        ctx.lineTo(gx + b.skew, b.y1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(36, 19, 12, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, b.y1);
      ctx.lineTo(CANVAS_WIDTH, b.y1);
      ctx.stroke();
    });
  } else {
    // 2.5D autumn farmyard dirt lane with grass verge & perspective stones
    ctx.fillStyle = '#4c7036';
    ctx.fillRect(0, floorTop, CANVAS_WIDTH, 14);
    ctx.fillStyle = '#658c44';
    ctx.fillRect(0, floorTop, CANVAS_WIDTH, 5);
    const step = 104;
    const offset = -(worldX % step);
    for (let gx = offset; gx < CANVAS_WIDTH + step; gx += step) {
      ctx.fillStyle = 'rgba(36, 19, 12, 0.24)';
      ctx.beginPath();
      ctx.ellipse(gx + 28, floorTop + 36, 26, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(gx + 76, floorTop + 66, 20, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Crisp baseboard / back-edge molding separating wall from 2.5D floor
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, floorTop);
  ctx.lineTo(CANVAS_WIDTH, floorTop);
  ctx.stroke();
}

function drawFreedomDoor(ctx, x, time) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  const pulse = 0.86 + Math.sin(time * 5) * 0.14;
  const glow = ctx.createRadialGradient(58, -110, 18, 58, -110, 210);
  glow.addColorStop(0, `rgba(255, 248, 196, ${0.95 * pulse})`);
  glow.addColorStop(1, 'rgba(255, 210, 96, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(58, -110, 210, 0, Math.PI * 2);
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
