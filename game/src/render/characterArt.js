// Painterly storybook character art: Tom the Turkey, Farmer Jeb (buffalo-plaid + woven net), & Biscuit the Barn Hound.

import { GROUND_Y } from '../engine/constants.js';
import { PALETTE } from './palette.js';

export function drawTurkey(ctx, turkey, time, options = {}) {
  const { combo = 1, routeMultiplier = 1, farmerAlert = false, celebrating = false, afterimages = [] } = options;

  // Render golden Feather-Dash afterimages behind Tom
  for (const ghost of afterimages) {
    const a = (ghost.life / ghost.maxLife) * 0.42;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(ghost.x, ghost.y);
    ctx.scale(1.18, 1.18);
    ctx.rotate(ghost.pitch);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.ellipse(0, -32, 32, 24, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(turkey.x, turkey.y);

  if (turkey.invulnTimer > 0 && Math.floor(turkey.invulnTimer * 16) % 2 === 0) {
    ctx.globalAlpha = 0.5;
  }

  // Soft 2.5D cast floor shadow
  const airFactor = Math.max(0.32, 1 - (GROUND_Y - turkey.y) / 360);
  ctx.fillStyle = 'rgba(30, 14, 7, 0.40)';
  ctx.beginPath();
  ctx.ellipse(0, GROUND_Y - turkey.y + 4, 38 * airFactor, 11 * airFactor, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden streak / 2x route rim aura
  if (combo >= 4 || routeMultiplier > 1 || celebrating) {
    const aura = ctx.createRadialGradient(4, -40, 12, 4, -40, 68);
    aura.addColorStop(0, 'rgba(255, 224, 102, 0.46)');
    aura.addColorStop(1, 'rgba(255, 162, 50, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(4, -40, 68, 0, Math.PI * 2);
    ctx.fill();
  }

  const crouchScaleY = turkey.ducking ? 0.66 : 1;
  const crouchScaleX = turkey.ducking ? 1.2 : 1;
  const bounceY = celebrating ? -Math.abs(Math.sin(time * 9)) * 18 : 0;
  ctx.translate(0, bounceY);
  ctx.scale(turkey.squashX * crouchScaleX * 1.22, turkey.squashY * crouchScaleY * 1.22);
  ctx.rotate(celebrating ? Math.sin(time * 8) * 0.08 : turkey.pitchAngle);

  // Dash speed streaks
  if (turkey.dashTimer > 0) {
    ctx.strokeStyle = '#ffe58f';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-46 - i * 14, -54 + i * 13);
      ctx.lineTo(-96 - i * 18, -54 + i * 13);
      ctx.stroke();
    }
  }

  // 7-feather layered painterly Thanksgiving tail fan with quills & cream-gold tips
  const tailColors = ['#8c1d18', '#c93822', '#e06d24', '#f4b942', '#e06d24', '#c93822', '#8c1d18'];
  const fanLift = turkey.onGround ? Math.sin(turkey.runCycle) * 0.07 : 0.16;
  ctx.save();
  ctx.translate(-17, -34);
  ctx.rotate(-0.24 + fanLift);
  for (let i = 0; i < tailColors.length; i++) {
    const ang = -1.32 + i * 0.27;
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = tailColors[i];
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -27, 9.2, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cream-gold tip band + dark spine vein
    ctx.fillStyle = '#fdf3dc';
    ctx.beginPath();
    ctx.ellipse(0, -45, 5.2, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(36, 19, 12, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(0, -41);
    ctx.stroke();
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

  // Volumetric radial-shaded plump chestnut body
  const bodyGrad = ctx.createRadialGradient(6, -38, 6, 0, -28, 30);
  bodyGrad.addColorStop(0, '#a65732');
  bodyGrad.addColorStop(0.55, '#6c341d');
  bodyGrad.addColorStop(1, '#3f1b0d');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -30, 28, 22, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm sunlit top rim highlight on breast & back
  ctx.strokeStyle = 'rgba(255, 214, 150, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(4, -32, 20, -Math.PI * 0.72, -Math.PI * 0.15);
  ctx.stroke();

  // Expressive splayed flapping wing
  const wingAngle = celebrating
    ? -0.78 + Math.sin(time * 18) * 0.35
    : turkey.fluttering
      ? Math.sin(turkey.wingFlap) * 1.08 - 0.38
      : Math.sin(turkey.wingFlap) * 0.28;
  ctx.save();
  ctx.translate(-2, -32);
  ctx.rotate(wingAngle);
  ctx.fillStyle = '#4e2312';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(-2, 4, 19, 10.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8b4628';
  ctx.beginPath();
  ctx.ellipse(-5, 2, 12, 5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck & shaded head
  const headBob = Math.sin(turkey.runCycle * 2) * 2.2;
  ctx.fillStyle = '#783c23';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(14, -60 + headBob, 14, 24, 7);
  ctx.fill();
  ctx.stroke();

  const headGrad = ctx.createRadialGradient(26, -66 + headBob, 2, 23, -60 + headBob, 15);
  headGrad.addColorStop(0, '#9e5332');
  headGrad.addColorStop(1, '#5e2c17');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(23, -60 + headBob, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Expressive comic eye + determined brow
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
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(28 + pupilOffset * 0.5, -65 + headBob, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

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

  // Beak & dangling red wattle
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

  const wattleSway = Math.sin(time * 13) * 2.2;
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.ellipse(36 + wattleSway * 0.4, -49 + headBob, 4.6, 8.8, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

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

  // Vision cone extending forward from Farmer Jeb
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

    if (isSusp) {
      ctx.strokeStyle = 'rgba(255, 214, 102, 0.50)';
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

  // Cast shadow
  ctx.fillStyle = 'rgba(30, 14, 7, 0.40)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 38, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = defeated ? 0 : Math.abs(Math.sin(farmer.stride)) * 6;
  const legSwing = defeated ? 0 : Math.sin(farmer.stride) * 14;
  const lean = defeated ? -0.05 : farmer.state === 'CHASE' || farmer.state === 'CORNERING' ? 0.14 : 0.04;
  ctx.scale(1.18, 1.18);
  ctx.rotate(lean);

  // Boots & legs
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#274675';
  ctx.beginPath();
  ctx.roundRect(-16 - legSwing * 0.5, -36 - bob * 0.3, 14, 34, 5);
  ctx.roundRect(4 + legSwing * 0.5, -36 - bob * 0.3, 14, 34, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4a2614';
  ctx.fillRect(-16 - legSwing * 0.5, -10 - bob * 0.3, 16, 9);
  ctx.fillRect(4 + legSwing * 0.5, -10 - bob * 0.3, 16, 9);

  // Buffalo-plaid flannel shirt torso
  ctx.fillStyle = '#b9312a';
  ctx.beginPath();
  ctx.roundRect(-24, -84 - bob, 48, 52, 12);
  ctx.fill();
  // Plaid checks
  ctx.fillStyle = 'rgba(36, 19, 12, 0.25)';
  ctx.fillRect(-22, -76 - bob, 44, 7);
  ctx.fillRect(-22, -62 - bob, 44, 7);
  ctx.fillRect(-12, -82 - bob, 8, 48);
  ctx.fillRect(6, -82 - bob, 8, 48);
  ctx.stroke();

  // Billowing crimson neckerchief fluttering behind collar
  const scarfWave = Math.sin(time * 14) * 5;
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.moveTo(-14, -82 - bob);
  ctx.lineTo(-34, -76 - bob + scarfWave);
  ctx.lineTo(-28, -67 - bob + scarfWave * 0.6);
  ctx.lineTo(-10, -75 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shaded denim overalls + brass rivets
  const denimGrad = ctx.createLinearGradient(-20, -68 - bob, 20, -30 - bob);
  denimGrad.addColorStop(0, '#3e6ba8');
  denimGrad.addColorStop(1, '#25436e');
  ctx.fillStyle = denimGrad;
  ctx.beginPath();
  ctx.roundRect(-20, -68 - bob, 40, 38, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-15, -82 - bob, 8, 18);
  ctx.fillRect(7, -82 - bob, 8, 18);
  ctx.fillStyle = '#f4b942';
  ctx.beginPath();
  ctx.arc(-11, -66 - bob, 3.2, 0, Math.PI * 2);
  ctx.arc(11, -66 - bob, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Shaded head
  const faceGrad = ctx.createRadialGradient(6, -102 - bob, 3, 2, -98 - bob, 18);
  faceGrad.addColorStop(0, '#fbd4b4');
  faceGrad.addColorStop(1, '#dfa47a');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.arc(2, -98 - bob, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (farmer.state === 'CHASE' || farmer.state === 'CORNERING') {
    ctx.fillStyle = 'rgba(214, 40, 40, 0.38)';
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

  // Bushy mustache
  ctx.fillStyle = '#5c341d';
  ctx.beginPath();
  ctx.ellipse(12, -92 - bob, 11, 5, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Sunlit woven straw hat
  ctx.fillStyle = '#f0be59';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -112 - bob, 30, 7.5, farmer.state === 'SUSPICIOUS' ? -0.14 : -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-14, -128 - bob, 28, 17, [8, 8, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a42422';
  ctx.fillRect(-14, -117 - bob, 28, 5);

  // Extended arm gripping bright-outlined wooden catcher pole & woven net
  const armWave = defeated
    ? -0.85 + Math.sin(time * 14) * 0.25
    : Math.sin(time * 12) * 0.18 + (farmer.lungeTimer > 0 ? 0.35 : 0);
  ctx.save();
  ctx.translate(16, -72 - bob);
  ctx.rotate(-0.18 + armWave);

  ctx.fillStyle = '#c48342';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-4, -4, 68, 8, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f2c19b';
  ctx.beginPath();
  ctx.arc(10, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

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

  // Alert state badge (? or !)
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

export function drawBarnHound(ctx, hound, time, options = {}) {
  const { confused = false } = options;
  ctx.save();
  ctx.translate(hound.x, hound.y);

  // Ground shadow
  ctx.fillStyle = 'rgba(30, 14, 7, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const bound = confused ? 0 : Math.abs(Math.sin(hound.stride)) * 6;
  const leg = confused ? 0 : Math.sin(hound.stride) * 11;
  ctx.scale(1.06, 1.06);

  // Wagging tail
  ctx.strokeStyle = '#9c5221';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -26 - bound);
  ctx.quadraticCurveTo(-34, -36 - bound + Math.sin(hound.tailWag) * 6, -30, -44 - bound);
  ctx.stroke();

  // Legs
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.fillStyle = '#c47533';
  ctx.beginPath();
  ctx.roundRect(-18 - leg * 0.5, -18 - bound * 0.4, 9, 18, 4);
  ctx.roundRect(10 + leg * 0.5, -18 - bound * 0.4, 9, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Hound torso with shaded russet coat
  const coatGrad = ctx.createRadialGradient(0, -28 - bound, 4, 0, -24 - bound, 26);
  coatGrad.addColorStop(0, '#e39449');
  coatGrad.addColorStop(1, '#a85a24');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.ellipse(0, -24 - bound, 24, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Red farm bandana collar
  ctx.fillStyle = '#c1292e';
  ctx.beginPath();
  ctx.moveTo(14, -31 - bound);
  ctx.lineTo(24, -26 - bound);
  ctx.lineTo(15, -15 - bound);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head & sniffing muzzle
  const sniffDrop = hound.state === 'SNIFFING' ? 7 : 0;
  ctx.fillStyle = '#d4823b';
  ctx.beginPath();
  ctx.arc(22, -34 - bound + sniffDrop, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tan snout + dark button nose
  ctx.fillStyle = '#f5d2a4';
  ctx.beginPath();
  ctx.ellipse(34, -31 - bound + sniffDrop, 9, 6, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(41, -33 - bound + sniffDrop, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Floppy chocolate-brown hound ear
  const earFlop = Math.sin(hound.stride * 1.3) * 0.2;
  ctx.save();
  ctx.translate(16, -38 - bound + sniffDrop);
  ctx.rotate(earFlop);
  ctx.fillStyle = '#5c2c16';
  ctx.beginPath();
  ctx.ellipse(-2, 8, 6.5, 13, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(25, -37 - bound + sniffDrop, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(26.5, -37 - bound + sniffDrop, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Sniff wavy lines or bark indicator
  if (hound.state === 'SNIFFING' && !confused) {
    ctx.strokeStyle = '#ffe58f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(48, -32 - bound + sniffDrop, 6 + Math.sin(time * 10) * 2, -0.7, 0.7);
    ctx.stroke();
  }

  ctx.restore();
}
