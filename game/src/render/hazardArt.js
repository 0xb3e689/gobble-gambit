// 2.5D Extruded Thanksgiving Hazards (Roasting Oven, Carving Knife, Thrown Rope Net, Banquet Table, Hay Bale) & Particles.

import { PALETTE } from './palette.js';

export function drawObstacles(ctx, obstacles, time) {
  for (const obs of obstacles) {
    if (obs.type === 'oven') {
      drawRoastingOven(ctx, obs, time);
    } else if (obs.type === 'knife') {
      drawCarvingKnife(ctx, obs, time);
    } else if (obs.type === 'net') {
      drawThrownNet(ctx, obs);
    } else if (obs.type === 'hay') {
      drawHayBale(ctx, obs);
    } else if (obs.type === 'table') {
      drawKitchenTable(ctx, obs, time);
    } else if (obs.type === 'gravy') {
      drawGravySlick(ctx, obs);
    }
  }
}

function drawRoastingOven(ctx, obs, time) {
  ctx.save();
  ctx.translate(obs.x, obs.y);

  // Intense warm firelight pool spilling onto the 2.5D floor
  const floorGlow = ctx.createRadialGradient(obs.w / 2, obs.h + 4, 12, obs.w / 2, obs.h + 4, 118);
  floorGlow.addColorStop(0, 'rgba(255, 142, 38, 0.62)');
  floorGlow.addColorStop(0.55, 'rgba(255, 96, 24, 0.26)');
  floorGlow.addColorStop(1, 'rgba(255, 80, 18, 0)');
  ctx.fillStyle = floorGlow;
  ctx.beginPath();
  ctx.ellipse(obs.w / 2, obs.h + 4, 118, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rising heat shimmer & wavy heat lines
  const heatAlpha = 0.36 + Math.sin(obs.heatPhase) * 0.12;
  const heatGrad = ctx.createLinearGradient(obs.w / 2, 10, obs.w / 2, -74);
  heatGrad.addColorStop(0, `rgba(255, 118, 32, ${heatAlpha})`);
  heatGrad.addColorStop(1, 'rgba(255, 118, 32, 0)');
  ctx.fillStyle = heatGrad;
  ctx.fillRect(8, -70, obs.w - 16, 80);

  ctx.strokeStyle = 'rgba(255, 224, 140, 0.7)';
  ctx.lineWidth = 2.5;
  for (let w = 0; w < 3; w++) {
    const wx = 26 + w * 32;
    ctx.beginPath();
    ctx.moveTo(wx, -6);
    ctx.quadraticCurveTo(wx + Math.sin(time * 7 + w) * 8, -28, wx, -50);
    ctx.stroke();
  }

  // Stovepipe chimney
  ctx.fillStyle = '#241c1a';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(obs.w - 30, -32, 22, 36);
  ctx.strokeRect(obs.w - 30, -32, 22, 36);

  // 2.5D Extruded right side panel & angled stovetop depth plane
  ctx.fillStyle = '#1f1816';
  ctx.beginPath();
  ctx.moveTo(obs.w, 0);
  ctx.lineTo(obs.w + 16, -12);
  ctx.lineTo(obs.w + 16, obs.h - 14);
  ctx.lineTo(obs.w, obs.h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#473934';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(16, -12);
  ctx.lineTo(obs.w + 16, -12);
  ctx.lineTo(obs.w, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Simmering copper pot sitting on the 2.5D stovetop!
  ctx.fillStyle = '#c86b31';
  ctx.beginPath();
  ctx.roundRect(18, -28, 38, 22, [4, 4, 8, 8]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f4b942';
  ctx.fillRect(15, -31, 44, 6);
  ctx.strokeRect(15, -31, 44, 6);

  // Front cast-iron oven chassis
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.beginPath();
  ctx.roundRect(0, 0, obs.w, obs.h, [6, 6, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Brass top trim & temperature nameplate
  ctx.fillStyle = PALETTE.ovenTrim;
  ctx.fillRect(6, 7, obs.w - 12, 18);
  ctx.strokeRect(6, 7, obs.w - 12, 18);

  ctx.fillStyle = '#24130c';
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`OVEN ${obs.tempLabel}`, obs.w / 2, 20);

  // Blazing open firebox window
  const flicker = Math.sin(time * 18 + obs.heatPhase) * 4.5;
  const fireGrad = ctx.createRadialGradient(obs.w / 2, 76, 8, obs.w / 2, 76, 56);
  fireGrad.addColorStop(0, PALETTE.ovenGlowCore);
  fireGrad.addColorStop(0.5, PALETTE.ovenGlowMid);
  fireGrad.addColorStop(1, PALETTE.ovenGlowOuter);
  ctx.fillStyle = fireGrad;
  ctx.beginPath();
  ctx.roundRect(14, 35, obs.w - 28, 65, 8);
  ctx.fill();
  ctx.stroke();

  // Multi-layered volumetric dancing flames
  ctx.fillStyle = '#ff9c3b';
  for (let i = 0; i < 3; i++) {
    const fx = 30 + i * 29;
    const fh = 30 + ((i === 1 ? 12 : 0) + flicker);
    ctx.beginPath();
    ctx.moveTo(fx - 15, 96);
    ctx.quadraticCurveTo(fx, 96 - fh * 1.4, fx + 15, 96);
    ctx.fill();
  }
  ctx.fillStyle = '#fff9c4';
  for (let i = 0; i < 3; i++) {
    const fx = 30 + i * 29;
    const fh = 22 + ((i === 1 ? 9 : 0) + flicker * 0.7);
    ctx.beginPath();
    ctx.moveTo(fx - 9, 96);
    ctx.quadraticCurveTo(fx, 96 - fh * 1.35, fx + 9, 96);
    ctx.fill();
  }

  // Metal roasting rack bars + brass oven handle
  ctx.strokeStyle = 'rgba(36, 19, 12, 0.74)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(16, 74);
  ctx.lineTo(obs.w - 16, 74);
  ctx.stroke();

  ctx.fillStyle = '#f4b942';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(26, 29, obs.w - 52, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Cast-iron legs
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(8, obs.h - 8, 14, 10);
  ctx.fillRect(obs.w - 22, obs.h - 8, 14, 10);

  ctx.restore();
}

function drawCarvingKnife(ctx, obs, time) {
  ctx.save();
  if (obs.mode === 'swing') {
    ctx.strokeStyle = '#3b2b26';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(obs.anchorX, 0);
    ctx.lineTo(obs.anchorX, obs.anchorY);
    ctx.lineTo(obs.x + obs.w / 2, obs.y + obs.h / 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 240, 210, 0.36)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(obs.anchorX, obs.anchorY, obs.ropeLen, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const cx = obs.x + obs.w / 2;
  const cy = obs.y + obs.h / 2;
  ctx.translate(cx, cy);
  ctx.scale(1.28, 1.28);
  ctx.rotate(obs.mode === 'swing' ? -obs.angle : obs.angle);

  // Double crimson & gold slash swoosh
  ctx.strokeStyle = 'rgba(255, 112, 64, 0.68)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 49, -0.78, 0.58);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 240, 175, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 42, -0.68, 0.48);
  ctx.stroke();

  // Metallic gradient carving blade
  const bladeGrad = ctx.createLinearGradient(-44, -12, 14, 12);
  bladeGrad.addColorStop(0, '#ffffff');
  bladeGrad.addColorStop(0.55, PALETTE.steelLight);
  bladeGrad.addColorStop(1, '#98a9b8');
  ctx.fillStyle = bladeGrad;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-45, -5);
  ctx.lineTo(14, -13);
  ctx.lineTo(14, 11);
  ctx.quadraticCurveTo(-18, 14, -45, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Specular star glint on tip
  const glint = 0.65 + Math.abs(Math.sin(time * 10)) * 0.55;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-33, -4, 3.8 * glint, 0, Math.PI * 2);
  ctx.fill();

  // Wooden handle + brass rivets
  ctx.fillStyle = '#5c2e16';
  ctx.beginPath();
  ctx.roundRect(14, -8, 29, 16, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f4b942';
  ctx.beginPath();
  ctx.arc(23, 0, 2.5, 0, Math.PI * 2);
  ctx.arc(34, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawThrownNet(ctx, obs) {
  ctx.save();
  const cx = obs.x + obs.w / 2;
  const cy = obs.y + obs.h / 2;
  ctx.translate(cx, cy);
  ctx.rotate(obs.angle);

  // Trailing golden arc swoosh
  ctx.strokeStyle = 'rgba(255, 224, 130, 0.48)';
  ctx.lineWidth = 3;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, 42, Math.PI * 0.65, Math.PI * 1.45);
  ctx.stroke();
  ctx.setLineDash([]);

  // Translucent rope net body
  ctx.fillStyle = 'rgba(244, 211, 146, 0.36)';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 36, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crisscross diamond rope mesh
  ctx.strokeStyle = '#9e6c1d';
  ctx.lineWidth = 2;
  for (let i = -24; i <= 24; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, -18);
    ctx.lineTo(i + 10, 18);
    ctx.moveTo(i + 10, -18);
    ctx.lineTo(i, 18);
    ctx.stroke();
  }

  // Weighted brass snare beads on corners
  ctx.fillStyle = '#f4b942';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  for (const [bx, by] of [[-32, -8], [32, -8], [-28, 14], [28, 14]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawHayBale(ctx, obs) {
  ctx.save();
  ctx.translate(obs.x, obs.y);
  // Cast floor shadow
  ctx.fillStyle = 'rgba(30, 14, 7, 0.32)';
  ctx.beginPath();
  ctx.ellipse(obs.w / 2 + 6, obs.h + 3, obs.w * 0.56, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;

  // 2.5D Top & Side faces
  ctx.fillStyle = '#f7d882';
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(18, -11);
  ctx.lineTo(obs.w + 14, -11);
  ctx.lineTo(obs.w, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b07b22';
  ctx.beginPath();
  ctx.moveTo(obs.w, 0);
  ctx.lineTo(obs.w + 14, -11);
  ctx.lineTo(obs.w + 14, obs.h - 11);
  ctx.lineTo(obs.w, obs.h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front face
  ctx.fillStyle = PALETTE.hayMid;
  ctx.beginPath();
  ctx.roundRect(0, 0, obs.w, obs.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.hayLight;
  ctx.fillRect(6, 6, obs.w - 12, 16);
  ctx.strokeStyle = '#9e6c1d';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(12 + i * 20, 34 + (i % 2) * 14);
    ctx.lineTo(24 + i * 20, 34 + (i % 2) * 14);
    ctx.stroke();
  }
  ctx.strokeStyle = '#734418';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(24, obs.h);
  ctx.moveTo(obs.w - 24, 0);
  ctx.lineTo(obs.w - 24, obs.h);
  ctx.stroke();

  ctx.fillStyle = 'rgba(35, 18, 11, 0.86)';
  ctx.beginPath();
  ctx.roundRect(obs.w / 2 - 30, -34, 60, 19, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe58f';
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE [S]', obs.w / 2, -21);
  ctx.restore();
}

function drawKitchenTable(ctx, obs, time) {
  ctx.save();
  ctx.translate(obs.x, obs.y);
  // Floor shadow under banquet table
  ctx.fillStyle = 'rgba(28, 12, 6, 0.36)';
  ctx.beginPath();
  ctx.ellipse(obs.w / 2 + 8, obs.h + 3, obs.w * 0.56, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;

  // Back 2.5D legs
  ctx.fillStyle = '#331a0d';
  ctx.fillRect(22, 14, 10, obs.h - 22);
  ctx.fillRect(obs.w - 10, 14, 10, obs.h - 22);

  // Front oak legs
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(10, 20, 12, obs.h - 20);
  ctx.strokeRect(10, 20, 12, obs.h - 20);
  ctx.fillRect(obs.w - 22, 20, 12, obs.h - 20);
  ctx.strokeRect(obs.w - 22, 20, 12, obs.h - 20);

  // 2.5D Angled tabletop surface with festive Thanksgiving runner
  ctx.fillStyle = '#fdf3dc';
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(14, -14);
  ctx.lineTo(obs.w + 20, -14);
  ctx.lineTo(obs.w + 8, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front tablecloth overhang with crimson stripe
  ctx.fillStyle = '#fdf3dc';
  ctx.beginPath();
  ctx.roundRect(-4, 0, obs.w + 12, 22, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b9312a';
  ctx.fillRect(4, 10, obs.w - 4, 8);

  // Glazed Pumpkin Pie + Cranberry Bowl + 3-branch Brass Candelabra!
  ctx.fillStyle = '#d97a2b';
  ctx.beginPath();
  ctx.ellipse(42, -7, 22, 9, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fdf3dc';
  ctx.beginPath();
  ctx.arc(42, -12, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Cranberry sauce dish
  ctx.fillStyle = '#a42422';
  ctx.beginPath();
  ctx.ellipse(78, -6, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Brass candelabra + flickering flames
  const cx = obs.w - 26;
  ctx.fillStyle = '#f4b942';
  ctx.fillRect(cx - 4, -22, 8, 16);
  ctx.strokeRect(cx - 4, -22, 8, 16);
  const candleFlick = Math.sin(time * 16) * 1.5;
  ctx.fillStyle = '#ffea80';
  ctx.beginPath();
  ctx.ellipse(cx + candleFlick * 0.4, -29, 4.5, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(35, 18, 11, 0.86)';
  ctx.beginPath();
  ctx.roundRect(obs.w / 2 - 28, -44, 60, 19, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe58f';
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE [S]', obs.w / 2 + 2, -31);
  ctx.restore();
}

function drawGravySlick(ctx, obs) {
  ctx.save();
  ctx.fillStyle = '#5a3216';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(obs.x + obs.w / 2, obs.y + 10, obs.w / 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a86936';
  ctx.beginPath();
  ctx.ellipse(obs.x + obs.w * 0.42, obs.y + 8, obs.w * 0.22, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCollectibles(ctx, collectibles) {
  for (const item of collectibles) {
    const bob = Math.sin(item.bobPhase) * 5;
    ctx.save();
    ctx.translate(item.x, item.y + bob);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;

    if (item.kind === 'corn') {
      ctx.rotate(-0.25);
      ctx.fillStyle = '#f6c343';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4f8a4b';
      ctx.beginPath();
      ctx.ellipse(-6, 9, 5, 11, -0.4, 0, Math.PI * 2);
      ctx.ellipse(6, 9, 5, 11, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (item.kind === 'acorn') {
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 28);
      glow.addColorStop(0, 'rgba(255, 224, 102, 0.85)');
      glow.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f4b942';
      ctx.beginPath();
      ctx.arc(0, 3, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7c431f';
      ctx.beginPath();
      ctx.arc(0, -4, 13, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (item.kind === 'berry') {
      ctx.fillStyle = '#d62828';
      ctx.beginPath();
      ctx.arc(-6, -2, 8, 0, Math.PI * 2);
      ctx.arc(6, -2, 8, 0, Math.PI * 2);
      ctx.lineTo(0, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff9aa2';
      ctx.beginPath();
      ctx.arc(-7, -4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawParticles(ctx, particles) {
  for (const leaf of particles.leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.angle);
    ctx.fillStyle = leaf.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Narrow-Escape kinetic rings
  for (const ring of particles.rings) {
    const alpha = Math.max(0, ring.life / ring.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = 4 * alpha + 1.5;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const p of particles.particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = p.kind === 'steam' || p.kind === 'dust' ? alpha * 0.48 : alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    if (p.kind === 'feather') {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'confetti') {
      ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const pop of particles.popups) {
    const alpha = Math.min(1, pop.life / 0.35);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${Math.round(22 * pop.scale)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}
