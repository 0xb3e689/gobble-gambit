// High-contrast storybook rendering for Roasting Ovens, Carving Knives, Cover, Collectibles, and Particles.

import { PALETTE } from './palette.js';

export function drawObstacles(ctx, obstacles, time) {
  for (const obs of obstacles) {
    if (obs.type === 'oven') {
      drawRoastingOven(ctx, obs, time);
    } else if (obs.type === 'knife') {
      drawCarvingKnife(ctx, obs);
    } else if (obs.type === 'hay') {
      drawHayBale(ctx, obs);
    } else if (obs.type === 'table') {
      drawKitchenTable(ctx, obs);
    } else if (obs.type === 'gravy') {
      drawGravySlick(ctx, obs);
    }
  }
}

function drawRoastingOven(ctx, obs, time) {
  ctx.save();
  ctx.translate(obs.x, obs.y);

  // Rising heat shimmer above oven
  const heatAlpha = 0.28 + Math.sin(obs.heatPhase) * 0.12;
  const heatGrad = ctx.createLinearGradient(obs.w / 2, 10, obs.w / 2, -62);
  heatGrad.addColorStop(0, `rgba(255, 118, 32, ${heatAlpha})`);
  heatGrad.addColorStop(1, 'rgba(255, 118, 32, 0)');
  ctx.fillStyle = heatGrad;
  ctx.fillRect(10, -58, obs.w - 20, 68);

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

  // Brass top trim & dial
  ctx.fillStyle = PALETTE.ovenTrim;
  ctx.fillRect(6, 7, obs.w - 12, 16);
  ctx.strokeRect(6, 7, obs.w - 12, 16);

  // Temperature badge ("425°F" / "450°F")
  ctx.fillStyle = '#fdf3dc';
  ctx.font = '900 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`OVEN ${obs.tempLabel}`, obs.w / 2, 19);

  // Blazing open firebox window
  const flicker = Math.sin(time * 18 + obs.heatPhase) * 4;
  const fireGrad = ctx.createRadialGradient(obs.w / 2, 74, 8, obs.w / 2, 74, 48);
  fireGrad.addColorStop(0, PALETTE.ovenGlowCore);
  fireGrad.addColorStop(0.55, PALETTE.ovenGlowMid);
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
    const fh = 22 + ((i === 1 ? 10 : 0) + flicker);
    ctx.beginPath();
    ctx.moveTo(fx - 10, 92);
    ctx.quadraticCurveTo(fx, 92 - fh * 1.4, fx + 10, 92);
    ctx.fill();
  }

  // Metal roasting rack bars
  ctx.strokeStyle = 'rgba(36, 19, 12, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(16, 72);
  ctx.lineTo(obs.w - 16, 72);
  ctx.stroke();

  // Oven legs
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(8, obs.h - 8, 14, 10);
  ctx.fillRect(obs.w - 22, obs.h - 8, 14, 10);

  ctx.restore();
}

function drawCarvingKnife(ctx, obs) {
  ctx.save();
  if (obs.mode === 'swing') {
    // Ceiling mount & pendulum chain
    ctx.strokeStyle = '#3b2b26';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(obs.anchorX, 0);
    ctx.lineTo(obs.anchorX, obs.anchorY);
    ctx.lineTo(obs.x + obs.w / 2, obs.y + obs.h / 2);
    ctx.stroke();

    // Motion arc indicator
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.25)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(obs.anchorX, obs.anchorY, obs.ropeLen, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const cx = obs.x + obs.w / 2;
  const cy = obs.y + obs.h / 2;
  ctx.translate(cx, cy);
  ctx.scale(1.22, 1.22);
  ctx.rotate(obs.mode === 'swing' ? -obs.angle : obs.angle);

  // Crimson motion swoosh behind blade for instant contact-sheet readability
  ctx.strokeStyle = 'rgba(255, 224, 150, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 44, -0.7, 0.55);
  ctx.stroke();

  // Gleaming steel carving blade
  ctx.fillStyle = PALETTE.steelLight;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-42, -5);
  ctx.lineTo(14, -12);
  ctx.lineTo(14, 10);
  ctx.quadraticCurveTo(-18, 13, -42, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Metallic sheen stripe
  ctx.fillStyle = PALETTE.steelMid;
  ctx.beginPath();
  ctx.moveTo(-34, -2);
  ctx.lineTo(11, -5);
  ctx.lineTo(11, 2);
  ctx.lineTo(-26, 3);
  ctx.closePath();
  ctx.fill();

  // Wooden handle + brass rivets
  ctx.fillStyle = '#5c2e16';
  ctx.beginPath();
  ctx.roundRect(14, -8, 28, 16, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f4b942';
  ctx.beginPath();
  ctx.arc(23, 0, 2.4, 0, Math.PI * 2);
  ctx.arc(33, 0, 2.4, 0, Math.PI * 2);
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

  // Straw texture & twine ropes
  ctx.fillStyle = PALETTE.hayLight;
  ctx.fillRect(6, 6, obs.w - 12, 16);
  ctx.strokeStyle = '#734418';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(24, obs.h);
  ctx.moveTo(obs.w - 24, 0);
  ctx.lineTo(obs.w - 24, obs.h);
  ctx.stroke();

  // Stealth cover prompt
  ctx.fillStyle = 'rgba(35, 18, 11, 0.78)';
  ctx.beginPath();
  ctx.roundRect(obs.w / 2 - 28, -24, 56, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe58f';
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE [S]', obs.w / 2, -11);
  ctx.restore();
}

function drawKitchenTable(ctx, obs) {
  ctx.save();
  ctx.translate(obs.x, obs.y);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;

  // Table legs
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(8, 18, 12, obs.h - 18);
  ctx.strokeRect(8, 18, 12, obs.h - 18);
  ctx.fillRect(obs.w - 20, 18, 12, obs.h - 18);
  ctx.strokeRect(obs.w - 20, 18, 12, obs.h - 18);

  // Tabletop with checkered cloth overhang
  ctx.fillStyle = '#fdf3dc';
  ctx.beginPath();
  ctx.roundRect(-4, 0, obs.w + 8, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b9312a';
  ctx.fillRect(4, 10, obs.w - 8, 8);

  ctx.fillStyle = 'rgba(35, 18, 11, 0.78)';
  ctx.beginPath();
  ctx.roundRect(obs.w / 2 - 28, -24, 56, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe58f';
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE [S]', obs.w / 2, -11);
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
      // Golden heirloom corn cob
      ctx.rotate(-0.25);
      ctx.fillStyle = '#f6c343';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Husk leaves
      ctx.fillStyle = '#4f8a4b';
      ctx.beginPath();
      ctx.ellipse(-6, 9, 5, 11, -0.4, 0, Math.PI * 2);
      ctx.ellipse(6, 9, 5, 11, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (item.kind === 'acorn') {
      // Glowing golden acorn
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
      glow.addColorStop(0, 'rgba(255, 224, 102, 0.75)');
      glow.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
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
      // Cranberry heart pickup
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
  // Ambient autumn leaves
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
    ctx.globalAlpha = p.kind === 'steam' ? alpha * 0.45 : alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    if (p.kind === 'feather') {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Floating comic callout popups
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
