// Particle effects (feathers, embers, steam, autumn leaves) and floating comic popups.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../engine/constants.js';

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.popups = [];
    this.leaves = [];
    this.seedAmbientLeaves();
  }

  seedAmbientLeaves() {
    this.leaves = [];
    const colors = ['#d95d1e', '#f4b942', '#a42422', '#e78b33'];
    for (let i = 0; i < 18; i++) {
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

  spawnFeathers(x, y, count = 10) {
    const colors = ['#a42422', '#e06d24', '#f4b942', '#5b2e1a'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 210;
      this.particles.push({
        kind: 'feather',
        x,
        y,
        vx: Math.cos(ang) * spd - 40,
        vy: Math.sin(ang) * spd - 90,
        size: 7 + Math.random() * 6,
        angle: ang,
        spin: (Math.random() - 0.5) * 8,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
        color: colors[i % colors.length],
      });
    }
  }

  spawnEmbers(x, y, count = 4) {
    const colors = ['#fff1a8', '#ff9c3b', '#e0421e'];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        kind: 'ember',
        x: x + (Math.random() - 0.5) * 34,
        y,
        vx: (Math.random() - 0.5) * 50 - 30,
        vy: -70 - Math.random() * 110,
        size: 3 + Math.random() * 4,
        angle: 0,
        spin: 0,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        color: colors[i % colors.length],
      });
    }
  }

  spawnSteam(x, y) {
    this.particles.push({
      kind: 'steam',
      x: x + (Math.random() - 0.5) * 28,
      y,
      vx: -35 + (Math.random() - 0.5) * 25,
      vy: -65 - Math.random() * 45,
      size: 12 + Math.random() * 14,
      angle: 0,
      spin: 0,
      life: 0.65,
      maxLife: 0.65,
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
        vx: Math.cos(ang) * 140,
        vy: Math.sin(ang) * 140 - 30,
        size: 5 + Math.random() * 3,
        angle: ang,
        spin: 4,
        life: 0.4,
        maxLife: 0.4,
        color,
      });
    }
  }

  spawnPopup(x, y, text, color = '#fdf3dc', scale = 1) {
    let adjustedY = y;
    for (const existing of this.popups) {
      if (Math.abs(existing.x - x) < 110 && Math.abs(existing.y - adjustedY) < 28) {
        adjustedY -= 30;
      }
    }
    this.popups.push({
      x,
      y: adjustedY,
      text,
      color,
      scale,
      vy: -58,
      life: 0.95,
      maxLife: 0.95,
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

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'feather') {
        p.vy += 260 * dt;
        p.vx *= 0.985;
        p.angle += p.spin * dt;
      } else if (p.kind === 'steam') {
        p.size += 18 * dt;
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      pop.vy *= 0.95;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }
}
