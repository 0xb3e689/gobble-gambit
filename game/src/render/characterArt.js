// Expressive storybook art for the Turkey protagonist and Farmer Jeb (with vision cone & alert badge).

import { PALETTE } from './palette.js';

export function drawTurkey(ctx, turkey, time) {
  ctx.save();
  ctx.translate(turkey.x, turkey.y);

  // Blink during invulnerability frames
  if (turkey.invulnTimer > 0 && Math.floor(turkey.invulnTimer * 16) % 2 === 0) {
    ctx.globalAlpha = 0.5;
  }

  // Ground shadow
  const airFactor = Math.max(0.35, 1 - (592 - turkey.y) / 360);
  ctx.fillStyle = 'rgba(36, 19, 12, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 592 - turkey.y + 4, 30 * airFactor, 9 * airFactor, 0, 0, Math.PI * 2);
  ctx.fill();

  const crouchScaleY = turkey.ducking ? 0.68 : 1;
  const crouchScaleX = turkey.ducking ? 1.18 : 1;
  ctx.scale(turkey.squashX * crouchScaleX * 1.18, turkey.squashY * crouchScaleY * 1.18);

  // Dash speed lines
  if (turkey.dashTimer > 0) {
    ctx.strokeStyle = '#ffe58f';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-48 - i * 16, -46 + i * 14);
      ctx.lineTo(-82 - i * 18, -46 + i * 14);
      ctx.stroke();
    }
  }

  // Iconic multi-colored Thanksgiving tail fan
  const tailColors = ['#a42422', '#e06d24', '#f4b942', '#d95d1e', '#a42422'];
  const fanLift = turkey.onGround ? Math.sin(turkey.runCycle) * 0.06 : 0.14;
  ctx.save();
  ctx.translate(-16, -34);
  ctx.rotate(-0.2 + fanLift);
  for (let i = 0; i < tailColors.length; i++) {
    const ang = -1.15 + i * 0.36;
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = tailColors[i];
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -24, 9.5, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Feather tip accent
    ctx.fillStyle = '#fdf3dc';
    ctx.beginPath();
    ctx.arc(0, -40, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs (animated running stride)
  const stride = turkey.onGround ? Math.sin(turkey.runCycle) * 11 : 6;
  ctx.strokeStyle = '#e58e26';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -16);
  ctx.lineTo(-10 - stride, -2);
  ctx.moveTo(8, -16);
  ctx.lineTo(12 + stride, -2);
  ctx.stroke();

  // Plump chestnut body
  ctx.fillStyle = '#6c341d';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -30, 27, 22, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm breast highlight
  ctx.fillStyle = '#8e4a2b';
  ctx.beginPath();
  ctx.ellipse(7, -28, 16, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flapping wing
  const wingAngle = turkey.fluttering
    ? Math.sin(turkey.wingFlap) * 0.95 - 0.35
    : Math.sin(turkey.wingFlap) * 0.25;
  ctx.save();
  ctx.translate(-2, -32);
  ctx.rotate(wingAngle);
  ctx.fillStyle = '#4e2312';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(-2, 4, 17, 10, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Neck & head
  const headBob = Math.sin(turkey.runCycle * 2) * 2;
  ctx.fillStyle = '#783c23';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(14, -60 + headBob, 14, 24, 7);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(23, -60 + headBob, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Expressive wide comic eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(27, -63 + headBob, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(29, -63 + headBob, 2.7, 0, Math.PI * 2);
  ctx.fill();

  // Beak
  ctx.fillStyle = '#f4b942';
  ctx.beginPath();
  ctx.moveTo(35, -62 + headBob);
  ctx.lineTo(48, -57 + headBob);
  ctx.lineTo(35, -52 + headBob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red wattle & snood (dangling over beak)
  const wattleSway = Math.sin(time * 12) * 2;
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.ellipse(36 + wattleSway * 0.4, -49 + headBob, 4.5, 8.5, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Stealth badge when hidden
  if (turkey.hidden) {
    ctx.fillStyle = '#2d6a4f';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-34, -104, 68, 22, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fdf3dc';
    ctx.font = '900 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', 0, -89);
  }

  ctx.restore();
}

export function drawFarmer(ctx, farmer, time) {
  ctx.save();
  ctx.translate(farmer.x, farmer.y);

  // Vision cone extending forward from Farmer Jeb
  const coneColor =
    farmer.state === 'CHASE' || farmer.state === 'CORNERING'
      ? 'rgba(235, 77, 48, 0.20)'
      : farmer.state === 'SUSPICIOUS'
        ? 'rgba(244, 185, 66, 0.22)'
        : 'rgba(255, 240, 175, 0.13)';
  const coneGrad = ctx.createLinearGradient(20, -78, farmer.visionRange, -40);
  coneGrad.addColorStop(0, coneColor);
  coneGrad.addColorStop(1, 'rgba(255, 240, 175, 0)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(22, -78);
  ctx.lineTo(farmer.visionRange, -148);
  ctx.lineTo(farmer.visionRange, 4);
  ctx.closePath();
  ctx.fill();

  // Shadow
  ctx.fillStyle = 'rgba(36, 19, 12, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.abs(Math.sin(farmer.stride)) * 6;
  const legSwing = Math.sin(farmer.stride) * 14;
  const lean = farmer.state === 'CHASE' || farmer.state === 'CORNERING' ? 0.14 : 0.04;
  ctx.scale(1.14, 1.14);
  ctx.rotate(lean);

  // Boots & legs
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#2b4c7e';
  ctx.beginPath();
  ctx.roundRect(-16 - legSwing * 0.5, -36 - bob * 0.3, 14, 34, 5);
  ctx.roundRect(4 + legSwing * 0.5, -36 - bob * 0.3, 14, 34, 5);
  ctx.fill();
  ctx.stroke();

  // Plaid shirt + Denim overalls torso
  ctx.fillStyle = '#b9312a';
  ctx.beginPath();
  ctx.roundRect(-24, -84 - bob, 48, 52, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#31578f';
  ctx.beginPath();
  ctx.roundRect(-20, -68 - bob, 40, 38, 8);
  ctx.fill();
  ctx.stroke();
  // Overall straps + brass buttons
  ctx.fillRect(-15, -82 - bob, 8, 18);
  ctx.fillRect(7, -82 - bob, 8, 18);
  ctx.fillStyle = '#f4b942';
  ctx.beginPath();
  ctx.arc(-11, -66 - bob, 3, 0, Math.PI * 2);
  ctx.arc(11, -66 - bob, 3, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#f2c19b';
  ctx.beginPath();
  ctx.arc(2, -98 - bob, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bushy angry eyebrow & eye
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(9, -100 - bob, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(4, -106 - bob);
  ctx.lineTo(15, -103 - bob);
  ctx.stroke();

  // Mustache
  ctx.fillStyle = '#5c341d';
  ctx.beginPath();
  ctx.ellipse(12, -92 - bob, 10, 4.5, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Straw hat
  ctx.fillStyle = '#eab653';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -112 - bob, 29, 7, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-14, -128 - bob, 28, 17, [8, 8, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a42422';
  ctx.fillRect(-14, -117 - bob, 28, 5);

  // Extended arm holding turkey-catching net / basting fork
  const armWave = Math.sin(time * 12) * 0.18 + (farmer.lungeTimer > 0 ? 0.35 : 0);
  ctx.save();
  ctx.translate(16, -72 - bob);
  ctx.rotate(-0.2 + armWave);
  // Wooden pole
  ctx.strokeStyle = '#6b3e20';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(66, -12);
  ctx.stroke();
  // Catcher net hoop
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillStyle = 'rgba(253, 243, 220, 0.55)';
  ctx.beginPath();
  ctx.ellipse(76, -14, 15, 22, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Alert state badge (? or !)
  const isAlert = farmer.state === 'CHASE' || farmer.state === 'CORNERING';
  const isSusp = farmer.state === 'SUSPICIOUS';
  if (isAlert || isSusp) {
    const badgeColor = isAlert ? '#d62828' : '#f4b942';
    ctx.fillStyle = badgeColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(4, -152 - bob, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isAlert ? '#fffaf0' : PALETTE.ink;
    ctx.font = '900 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isAlert ? '!' : '?', 4, -144 - bob);
  }

  ctx.restore();
}
