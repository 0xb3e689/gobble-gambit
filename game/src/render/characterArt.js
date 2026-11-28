// Expressive storybook art for the Turkey protagonist and Farmer Jeb (with vision cone, net mesh, & alert badges).

import { PALETTE } from './palette.js';

export function drawTurkey(ctx, turkey, time, options = {}) {
  const { combo = 1, routeMultiplier = 1, farmerAlert = false, celebrating = false } = options;

  ctx.save();
  ctx.translate(turkey.x, turkey.y);

  if (turkey.invulnTimer > 0 && Math.floor(turkey.invulnTimer * 16) % 2 === 0) {
    ctx.globalAlpha = 0.5;
  }

  // Ground shadow
  const airFactor = Math.max(0.32, 1 - (592 - turkey.y) / 360);
  ctx.fillStyle = 'rgba(36, 19, 12, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 592 - turkey.y + 4, 34 * airFactor, 10 * airFactor, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden combo / 2x route aura
  if (combo >= 4 || routeMultiplier > 1 || celebrating) {
    const aura = ctx.createRadialGradient(4, -40, 12, 4, -40, 62);
    aura.addColorStop(0, 'rgba(255, 224, 102, 0.42)');
    aura.addColorStop(1, 'rgba(255, 162, 50, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(4, -40, 62, 0, Math.PI * 2);
    ctx.fill();
  }

  const crouchScaleY = turkey.ducking ? 0.66 : 1;
  const crouchScaleX = turkey.ducking ? 1.2 : 1;
  const bounceY = celebrating ? -Math.abs(Math.sin(time * 9)) * 18 : 0;
  ctx.translate(0, bounceY);
  ctx.scale(turkey.squashX * crouchScaleX * 1.2, turkey.squashY * crouchScaleY * 1.2);
  ctx.rotate(celebrating ? Math.sin(time * 8) * 0.08 : turkey.pitchAngle);

  // Dash motion speed streaks
  if (turkey.dashTimer > 0) {
    ctx.strokeStyle = '#ffe58f';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-46 - i * 14, -54 + i * 13);
      ctx.lineTo(-92 - i * 18, -54 + i * 13);
      ctx.stroke();
    }
  }

  // Iconic multi-colored Thanksgiving tail fan (6 layered feathers)
  const tailColors = ['#a42422', '#e06d24', '#f4b942', '#d95d1e', '#a42422'];
  const fanLift = turkey.onGround ? Math.sin(turkey.runCycle) * 0.07 : 0.16;
  ctx.save();
  ctx.translate(-16, -34);
  ctx.rotate(-0.22 + fanLift);
  for (let i = 0; i < tailColors.length; i++) {
    const ang = -1.18 + i * 0.37;
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = tailColors[i];
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -25, 10, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cream & gold feather tip band
    ctx.fillStyle = '#fdf3dc';
    ctx.beginPath();
    ctx.arc(0, -42, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs + splayed turkey toes
  const stride = turkey.onGround ? Math.sin(turkey.runCycle) * 12 : 7;
  ctx.strokeStyle = '#e58e26';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -16);
  ctx.lineTo(-10 - stride, -3);
  ctx.moveTo(-10 - stride, -3);
  ctx.lineTo(-2 - stride, -2);
  ctx.moveTo(8, -16);
  ctx.lineTo(12 + stride, -3);
  ctx.moveTo(12 + stride, -3);
  ctx.lineTo(20 + stride, -2);
  ctx.stroke();

  // Plump chestnut body
  ctx.fillStyle = '#6c341d';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -30, 27, 22, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm breast feather highlight
  ctx.fillStyle = '#944e2e';
  ctx.beginPath();
  ctx.ellipse(7, -28, 16, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive flapping wing (with layered feather tips)
  const wingAngle = celebrating
    ? -0.75 + Math.sin(time * 18) * 0.35
    : turkey.fluttering
      ? Math.sin(turkey.wingFlap) * 1.05 - 0.35
      : Math.sin(turkey.wingFlap) * 0.28;
  ctx.save();
  ctx.translate(-2, -32);
  ctx.rotate(wingAngle);
  ctx.fillStyle = '#4e2312';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(-2, 4, 18, 10.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#783c23';
  ctx.beginPath();
  ctx.ellipse(-5, 2, 11, 5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck & head
  const headBob = Math.sin(turkey.runCycle * 2) * 2.2;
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

  // Expressive wide comic eye (with blink + alert pupil)
  const blinking = !farmerAlert && Math.sin(time * 2.3) > 0.97;
  if (blinking) {
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(22, -62 + headBob);
    ctx.lineTo(31, -62 + headBob);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(27, -63 + headBob, farmerAlert ? 6.6 : 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    const pupilOffset = turkey.hidden ? -1.5 : 2;
    ctx.beginPath();
    ctx.arc(27 + pupilOffset, -63 + headBob, farmerAlert ? 2.4 : 2.8, 0, Math.PI * 2);
    ctx.fill();
    // Specular catchlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(28 + pupilOffset * 0.5, -65 + headBob, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny comic sweat drop when Farmer is cornering!
  if (farmerAlert && !turkey.hidden && !celebrating) {
    ctx.fillStyle = '#90e0ef';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(14, -77 + headBob);
    ctx.quadraticCurveTo(19, -68 + headBob, 14, -66 + headBob);
    ctx.quadraticCurveTo(9, -68 + headBob, 14, -77 + headBob);
    ctx.fill();
    ctx.stroke();
  }

  // Beak
  ctx.fillStyle = '#f4b942';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(35, -62 + headBob);
  ctx.lineTo(49, -57 + headBob);
  ctx.lineTo(35, -52 + headBob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red wattle & snood (dangling over beak)
  const wattleSway = Math.sin(time * 13) * 2.2;
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.ellipse(36 + wattleSway * 0.4, -49 + headBob, 4.6, 8.8, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crisp green stealth pill when hidden
  if (turkey.hidden) {
    ctx.fillStyle = '#2d6a4f';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-36, -110, 72, 24, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fdf3dc';
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', 0, -94);
  }

  ctx.restore();
}

export function drawFarmer(ctx, farmer, time, options = {}) {
  const { defeated = false } = options;

  ctx.save();
  ctx.translate(farmer.x, farmer.y);

  // Vision cone extending forward from Farmer Jeb (hidden when defeated)
  if (!defeated) {
    const isChase = farmer.state === 'CHASE' || farmer.state === 'CORNERING';
    const isSusp = farmer.state === 'SUSPICIOUS';
    const coneColor = isChase
      ? 'rgba(235, 77, 48, 0.22)'
      : isSusp
        ? 'rgba(255, 206, 75, 0.30)'
        : 'rgba(255, 240, 175, 0.14)';
    const coneGrad = ctx.createLinearGradient(20, -86, farmer.visionRange, -40);
    coneGrad.addColorStop(0, coneColor);
    coneGrad.addColorStop(1, 'rgba(255, 240, 175, 0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(22, -88);
    ctx.lineTo(farmer.visionRange, -166);
    ctx.lineTo(farmer.visionRange, 4);
    ctx.closePath();
    ctx.fill();

    // Subtle cone edge lines when searching so stealth reads instantly in screenshots
    if (isSusp) {
      ctx.strokeStyle = 'rgba(255, 214, 102, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(22, -88);
      ctx.lineTo(farmer.visionRange * 0.85, -155);
      ctx.moveTo(22, -88);
      ctx.lineTo(farmer.visionRange * 0.85, -10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Shadow
  ctx.fillStyle = 'rgba(36, 19, 12, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 36, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = defeated ? 0 : Math.abs(Math.sin(farmer.stride)) * 6;
  const legSwing = defeated ? 0 : Math.sin(farmer.stride) * 14;
  const lean = defeated ? -0.05 : farmer.state === 'CHASE' || farmer.state === 'CORNERING' ? 0.14 : 0.04;
  ctx.scale(1.16, 1.16);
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
  // Leather boot toes
  ctx.fillStyle = '#4a2614';
  ctx.fillRect(-16 - legSwing * 0.5, -10 - bob * 0.3, 16, 9);
  ctx.fillRect(4 + legSwing * 0.5, -10 - bob * 0.3, 16, 9);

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

  // Flushed angry cheek when chasing
  if (farmer.state === 'CHASE' || farmer.state === 'CORNERING') {
    ctx.fillStyle = 'rgba(214, 40, 40, 0.35)';
    ctx.beginPath();
    ctx.arc(8, -94 - bob, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive eye & brow
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(9, -100 - bob, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (farmer.state === 'SUSPICIOUS') {
    ctx.moveTo(4, -106 - bob);
    ctx.lineTo(15, -108 - bob);
  } else {
    ctx.moveTo(4, -106 - bob);
    ctx.lineTo(15, -102 - bob);
  }
  ctx.stroke();

  // Mustache
  ctx.fillStyle = '#5c341d';
  ctx.beginPath();
  ctx.ellipse(12, -92 - bob, 10.5, 4.8, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Straw hat
  ctx.fillStyle = '#eab653';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -112 - bob, 29, 7, farmer.state === 'SUSPICIOUS' ? -0.14 : -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-14, -128 - bob, 28, 17, [8, 8, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a42422';
  ctx.fillRect(-14, -117 - bob, 28, 5);

  // Extended arm gripping bright-outlined wooden catcher pole & woven net!
  const armWave = defeated
    ? -0.85 + Math.sin(time * 14) * 0.25
    : Math.sin(time * 12) * 0.18 + (farmer.lungeTimer > 0 ? 0.35 : 0);
  ctx.save();
  ctx.translate(16, -72 - bob);
  ctx.rotate(-0.18 + armWave);

  // Outlined wooden pole (high-contrast ochre wood so it never vanishes on dark kitchen wood!)
  ctx.fillStyle = '#c48342';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-4, -4, 68, 8, 4);
  ctx.fill();
  ctx.stroke();

  // Gloved farmer hand gripping pole
  ctx.fillStyle = '#f2c19b';
  ctx.beginPath();
  ctx.arc(10, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Woven catcher net hoop + crisscross mesh
  ctx.fillStyle = 'rgba(253, 243, 220, 0.72)';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(76, 0, 15, 22, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(74, 42, 24, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(66, -12);
  ctx.lineTo(86, 12);
  ctx.moveTo(64, 4);
  ctx.lineTo(84, -14);
  ctx.moveTo(76, -19);
  ctx.lineTo(76, 19);
  ctx.stroke();
  ctx.restore();

  // Alert state badge (? or !) cleanly above straw hat
  const isAlert = !defeated && (farmer.state === 'CHASE' || farmer.state === 'CORNERING');
  const isSusp = !defeated && farmer.state === 'SUSPICIOUS';
  if (isAlert || isSusp) {
    const badgeColor = isAlert ? '#d62828' : '#f4b942';
    ctx.fillStyle = badgeColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, -154 - bob, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isAlert ? '#fffaf0' : PALETTE.ink;
    ctx.font = '900 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isAlert ? '!' : '?', 2, -146 - bob);
  }

  ctx.restore();
}
