// Particle effects: feathers, embers, steam, dust puffs, confetti, Narrow-Escape kinetic rings, dash afterimages, & leaves.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../engine/constants.js';

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.afterimages = [];
    this.popups = [];
    this.leaves = [];
    this.seedAmbientLeaves();
  }

  seedAmbientLeaves() {
    this.leaves = [];
    const colors = ['#d95d1e', '#f4b942', '#a42422', '#e78b33'];
    for (let i = 0; i < 22; i++) {
      this.leaves.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * (CANVAS_HEIGHT - 120),
        vx: -45 - Math.random() * 55,
        vy: 18 + Math.random() * 28,
        size: 6 + Math.random() * 7,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 3.4,
        color: colors[i % colors.length],
      });
    }
  }

  spawnNarrowRing(x, y) {
    this.rings.push({
      x,
      y,
      r: 16,
      maxR: 96,
      life: 0.42,
      maxLife: 0.42,
      color: '#ffe066',
    });
    this.spawnSparkles(x, y, '#ffe58f', 12);
  }

  spawnAfterimage(x, y, pitch = 0) {
    this.afterimages.push({
      x,
      y,
      pitch,
      life: 0.24,
      maxLife: 0.24,
    });
  }

  spawnFeathers(x, y, count = 10) {
    const colors = ['#a42422', '#e06d24', '#f4b942', '#6c341d', '#fdf3dc'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 95 + Math.random() * 225;
      this.particles.push({
        kind: 'feather',
        x,
        y,
        vx: Math.cos(ang) * spd - 55,
        vy: Math.sin(ang) * spd - 95,
        size: 8 + Math.random() * 6,
        angle: ang,
        spin: (Math.random() - 0.5) * 9,
        life: 0.62 + Math.random() * 0.45,
        maxLife: 1.07,
        color: colors[i % colors.length],
      });
    }
  }

  spawnDust(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        kind: 'dust',
        x: x + (Math.random() - 0.5) * 18,
        y: y - Math.random() * 6,
        vx: -65 - Math.random() * 65,
        vy: -18 - Math.random() * 38,
        size: 6 + Math.random() * 6,
        angle: 0,
        spin: 0,
        life: 0.34 + Math.random() * 0.2,
        maxLife: 0.54,
        color: '#e6c999',
      });
    }
  }

  spawnEmbers(x, y, count = 4) {
    const colors = ['#fff5b8', '#ff9c3b', '#ff5722'];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        kind: 'ember',
        x: x + (Math.random() - 0.5) * 48,
        y,
        vx: (Math.random() - 0.5) * 60 - 30,
        vy: -85 - Math.random() * 135,
        size: 3 + Math.random() * 4.5,
        angle: 0,
        spin: 0,
        life: 0.52 + Math.random() * 0.45,
        maxLife: 0.97,
        color: colors[i % colors.length],
      });
    }
  }

  spawnSteam(x, y) {
    this.particles.push({
      kind: 'steam',
      x: x + (Math.random() - 0.5) * 32,
      y,
      vx: -35 + (Math.random() - 0.5) * 28,
      vy: -68 - Math.random() * 48,
      size: 11 + Math.random() * 14,
      angle: 0,
      spin: 0,
      life: 0.68,
      maxLife: 0.68,
      color: '#fff6e5',
    });
  }

  spawnSparkles(x, y, color = '#ffe066', count = 8) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count;
      this.particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(ang) * 155,
        vy: Math.sin(ang) * 155 - 30,
        size: 5 + Math.random() * 3.5,
        angle: ang,
        spin: 4,
        life: 0.42,
        maxLife: 0.42,
        color,
      });
    }
  }

  spawnConfetti(x, y, count = 32) {
    const colors = ['#f4b942', '#e06d24', '#a42422', '#52b788', '#fdf3dc'];
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
      const spd = 140 + Math.random() * 280;
      this.particles.push({
        kind: 'confetti',
        x: x + (Math.random() - 0.5) * 200,
        y: y + (Math.random() - 0.5) * 60,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        size: 7 + Math.random() * 5,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 11,
        life: 1.9 + Math.random() * 1.1,
        maxLife: 3.0,
        color: colors[i % colors.length],
      });
    }
  }

  spawnPopup(x, y, text, color = '#fdf3dc', scale = 1) {
    let adjustedY = Math.max(134, y);
    for (const existing of this.popups) {
      if (Math.abs(existing.x - x) < 145 && Math.abs(existing.y - adjustedY) < 34) {
        adjustedY -= 34;
      }
    }
    this.popups.push({
      x,
      y: Math.max(122, adjustedY),
      text,
      color,
      scale,
      vy: -54,
      life: 0.92,
      maxLife: 0.92,
    });
  }

  update(dt, scrollSpeed) {
    for (const leaf of this.leaves) {
      leaf.x += (leaf.vx - scrollSpeed * 0.25) * dt;
      leaf.y += leaf.vy * dt + Math.sin(leaf.angle * 2) * 18 * dt;
      leaf.angle += leaf.spin * dt;
      if (leaf.x < -30) {
        leaf.x = CANVAS_WIDTH + 20;
        leaf.y = Math.random() * (CANVAS_HEIGHT - 160);
      }
      if (leaf.y > CANVAS_HEIGHT - 90) {
        leaf.y = -15;
        leaf.x = Math.random() * CANVAS_WIDTH;
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i];
      ring.life -= dt;
      if (ring.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const prog = 1 - ring.life / ring.maxLife;
      ring.r = 16 + (ring.maxR - 16) * prog;
    }

    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      const img = this.afterimages[i];
      img.life -= dt;
      img.x -= scrollSpeed * 0.22 * dt;
      if (img.life <= 0) this.afterimages.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'feather' || p.kind === 'confetti') {
        p.vy += (p.kind === 'confetti' ? 210 : 260) * dt;
        p.vx *= 0.985;
        p.angle += p.spin * dt;
      } else if (p.kind === 'steam' || p.kind === 'dust') {
        p.size += (p.kind === 'steam' ? 18 : 10) * dt;
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      pop.vy *= 0.94;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }
}
