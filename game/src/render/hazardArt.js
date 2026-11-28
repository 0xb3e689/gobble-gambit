// High-contrast storybook rendering for Roasting Ovens, Carving Knives, Cover, Collectibles, and Particles.

import { PALETTE } from './palette.js';

export function drawObstacles(ctx, obstacles, time) {
  for (const obs of obstacles) {
    if (obs.type === 'oven') {
      drawRoastingOven(ctx, obs, time);
    } else if (obs.type === 'knife') {
      drawCarvingKnife(ctx, obs, time);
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

  // Warm orange glow pool cast onto the floor in front of the oven
  const floorGlow = ctx.createRadialGradient(obs.w / 2, obs.h + 4, 10, obs.w / 2, obs.h + 4, 88);
  floorGlow.addColorStop(0, 'rgba(255, 136, 36, 0.5)');
  floorGlow.addColorStop(1, 'rgba(255, 118, 32, 0)');
  ctx.fillStyle = floorGlow;
  ctx.beginPath();
  ctx.ellipse(obs.w / 2, obs.h + 4, 88, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rising heat shimmer & wavy heat lines above oven
  const heatAlpha = 0.34 + Math.sin(obs.heatPhase) * 0.12;
  const heatGrad = ctx.createLinearGradient(obs.w / 2, 10, obs.w / 2, -68);
  heatGrad.addColorStop(0, `rgba(255, 118, 32, ${heatAlpha})`);
  heatGrad.addColorStop(1, 'rgba(255, 118, 32, 0)');
  ctx.fillStyle = heatGrad;
  ctx.fillRect(8, -64, obs.w - 16, 74);

  ctx.strokeStyle = 'rgba(255, 220, 135, 0.65)';
  ctx.lineWidth = 2.5;
  for (let w = 0; w < 3; w++) {
    const wx = 26 + w * 30;
    ctx.beginPath();
    ctx.moveTo(wx, -6);
    ctx.quadraticCurveTo(wx + Math.sin(time * 7 + w) * 8, -26, wx, -46);
    ctx.stroke();
  }

  // Stovepipe chimney
  ctx.fillStyle = '#2a211f';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(obs.w - 30, -28, 20, 32);
  ctx.strokeRect(obs.w - 30, -28, 20, 32);

  // Cast-iron oven chassis
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.beginPath();
  ctx.roundRect(0, 0, obs.w, obs.h, [10, 10, 4, 4]);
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
  const fireGrad = ctx.createRadialGradient(obs.w / 2, 74, 8, obs.w / 2, 74, 52);
  fireGrad.addColorStop(0, PALETTE.ovenGlowCore);
  fireGrad.addColorStop(0.52, PALETTE.ovenGlowMid);
  fireGrad.addColorStop(1, PALETTE.ovenGlowOuter);
  ctx.fillStyle = fireGrad;
  ctx.beginPath();
  ctx.roundRect(14, 34, obs.w - 28, 62, 8);
  ctx.fill();
  ctx.stroke();

  // Animated dancing flames inside oven
  ctx.fillStyle = '#fff5b8';
  for (let i = 0; i < 3; i++) {
    const fx = 30 + i * 26;
    const fh = 24 + ((i === 1 ? 11 : 0) + flicker);
    ctx.beginPath();
    ctx.moveTo(fx - 11, 93);
    ctx.quadraticCurveTo(fx, 93 - fh * 1.45, fx + 11, 93);
    ctx.fill();
  }

  // Metal roasting rack bars + brass oven handle
  ctx.strokeStyle = 'rgba(36, 19, 12, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(16, 72);
  ctx.lineTo(obs.w - 16, 72);
  ctx.stroke();

  ctx.fillStyle = '#f4b942';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(26, 28, obs.w - 52, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Oven legs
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

    ctx.strokeStyle = 'rgba(255, 240, 210, 0.34)';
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
  ctx.scale(1.26, 1.26);
  ctx.rotate(obs.mode === 'swing' ? -obs.angle : obs.angle);

  // High-contrast gold & crimson slash swoosh behind blade
  ctx.strokeStyle = 'rgba(255, 118, 72, 0.65)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 48, -0.75, 0.55);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 240, 175, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 41, -0.65, 0.45);
  ctx.stroke();

  // Gleaming steel carving blade
  ctx.fillStyle = PALETTE.steelLight;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-44, -5);
  ctx.lineTo(14, -13);
  ctx.lineTo(14, 11);
  ctx.quadraticCurveTo(-18, 14, -44, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Metallic bevel sheen
  ctx.fillStyle = PALETTE.steelMid;
  ctx.beginPath();
  ctx.moveTo(-36, -2);
  ctx.lineTo(11, -5);
  ctx.lineTo(11, 2);
  ctx.lineTo(-27, 3);
  ctx.closePath();
  ctx.fill();

  // Animated specular glint star on blade tip
  const glint = 0.6 + Math.abs(Math.sin(time * 9)) * 0.55;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-32, -4, 3.5 * glint, 0, Math.PI * 2);
  ctx.fill();

  // Wooden handle + brass bolster & rivets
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

function drawHayBale(ctx, obs) {
  ctx.save();
  ctx.translate(obs.x, obs.y);
  ctx.fillStyle = PALETTE.hayMid;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(0, 0, obs.w, obs.h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.hayLight;
  ctx.fillRect(6, 6, obs.w - 12, 16);
  // Straw flecks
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

  ctx.fillStyle = 'rgba(35, 18, 11, 0.84)';
  ctx.beginPath();
  ctx.roundRect(obs.w / 2 - 30, -25, 60, 19, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe58f';
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE [S]', obs.w / 2, -12);
  ctx.restore();
}

function drawKitchenTable(ctx, obs, time) {
  ctx.save();
  ctx.translate(obs.x, obs.y);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;

  // Table legs
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(10, 20, 12, obs.h - 20);
  ctx.strokeRect(10, 20, 12, obs.h - 20);
  ctx.fillRect(obs.w - 22, 20, 12, obs.h - 20);
  ctx.strokeRect(obs.w - 22, 20, 12, obs.h - 20);

  // Tabletop with red & cream Thanksgiving cloth
  ctx.fillStyle = '#fdf3dc';
  ctx.beginPath();
  ctx.roundRect(-4, 0, obs.w + 8, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b9312a';
  ctx.fillRect(4, 10, obs.w - 8, 8);

  // Pumpkin pie + brass candlestick on tabletop for unmistakable Thanksgiving flavor!
  ctx.fillStyle = '#d97a2b';
  ctx.beginPath();
  ctx.ellipse(38, -2, 20, 8, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fdf3dc';
  ctx.beginPath();
  ctx.arc(38, -7, 4, 0, Math.PI * 2);
  ctx.fill();

  // Candlestick + flickering flame
  ctx.fillStyle = '#f4b942';
  ctx.fillRect(obs.w - 38, -14, 8, 14);
  ctx.strokeRect(obs.w - 38, -14, 8, 14);
  const candleFlick = Math.sin(time * 16) * 1.5;
  ctx.fillStyle = '#ffdf73';
  ctx.beginPath();
  ctx.ellipse(obs.w - 34 + candleFlick * 0.4, -20, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(35, 18, 11, 0.84)';
  ctx.beginPath();
  ctx.roundRect(obs.w / 2 - 30, -34, 60, 19, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe58f';
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE [S]', obs.w / 2, -21);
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
  ctx.fillStyle = '#9e6232';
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
      glow.addColorStop(0, 'rgba(255, 224, 102, 0.8)');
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
