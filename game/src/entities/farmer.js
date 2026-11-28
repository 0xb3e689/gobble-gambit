// Farmer Jeb AI: PATROL -> SUSPICIOUS (?) -> CHASE (!) -> CORNERING with vision cone and lunge.

import { GROUND_Y, SCORING } from '../engine/constants.js';

export class FarmerAI {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 128;
    this.y = GROUND_Y;
    this.state = 'CHASE'; // PATROL | SUSPICIOUS | CHASE | CORNERING
    this.suspicion = 0.6;
    this.visionRange = 360;
    this.stride = 0;
    this.lungeTimer = 0;
    this.lungeCooldown = 2.6;
    this.searchTimer = 0;
    this.evadeAwarded = false;
  }

  get hitbox() {
    return {
      x: this.x - 28,
      y: this.y - 104,
      w: 56,
      h: 100,
    };
  }

  update(dt, turkey, stage, sound, particles, onScore) {
    this.stride += dt * (this.state === 'CHASE' || this.state === 'CORNERING' ? 14 : 7);
    this.lungeCooldown = Math.max(0, this.lungeCooldown - dt);
    if (this.lungeTimer > 0) this.lungeTimer = Math.max(0, this.lungeTimer - dt);

    const distToTurkey = turkey.x - this.x;
    const inVision = distToTurkey > -20 && distToTurkey < this.visionRange && !turkey.hidden;

    if (turkey.hidden) {
      // Turkey ducked behind cover — farmer slows down and searches
      this.suspicion = Math.max(0, this.suspicion - dt * 0.95);
      if (this.state === 'CHASE' || this.state === 'CORNERING') {
        this.state = 'SUSPICIOUS';
        this.searchTimer = 1.6;
        if (!this.evadeAwarded) {
          this.evadeAwarded = true;
          onScore(SCORING.stealthEvadePoints, 'SLIPPED PAST! +180', '#9ef0c0');
        }
      }
      if (this.suspicion <= 0.08) {
        this.state = 'PATROL';
      }
    } else if (inVision) {
      this.evadeAwarded = false;
      const prev = this.state;
      this.suspicion = Math.min(1, this.suspicion + dt * 1.45);
      if (this.suspicion >= 0.72) {
        this.state = distToTurkey < 185 ? 'CORNERING' : 'CHASE';
        if (prev === 'PATROL' || prev === 'SUSPICIOUS') {
          sound.playAlert();
          particles.spawnPopup(this.x + 28, this.y - 205, 'THERE HE IS!', '#ffcf56', 1.0);
        }
      } else {
        this.state = 'SUSPICIOUS';
      }
    } else {
      this.suspicion = Math.max(0.2, this.suspicion - dt * 0.35);
      this.state = this.suspicion > 0.45 ? 'SUSPICIOUS' : 'PATROL';
    }

    // Target X relative to turkey based on AI state
    let targetX = 115;
    if (this.state === 'PATROL') {
      targetX = 95 + Math.sin(this.stride * 0.25) * 28;
    } else if (this.state === 'SUSPICIOUS') {
      targetX = Math.max(105, Math.min(turkey.x - 190, 220));
    } else if (this.state === 'CHASE') {
      targetX = Math.max(125, turkey.x - 150);
    } else if (this.state === 'CORNERING') {
      targetX = Math.max(135, turkey.x - 95);
      if (this.lungeCooldown <= 0 && turkey.invulnTimer <= 0) {
        this.lungeTimer = 0.42;
        this.lungeCooldown = Math.max(2.0, 3.6 - stage.id * 0.55);
        sound.playAlert();
        particles.spawnPopup(this.x + 32, this.y - 205, 'GOTCHA!', '#ff7657', 1.0);
      }
    }

    const lungeBoost = this.lungeTimer > 0 ? 155 : 0;
    const moveRate = (stage.farmerSpeed * 0.42 + lungeBoost) * dt;
    const dx = targetX - this.x;
    if (Math.abs(dx) > 4) {
      this.x += Math.sign(dx) * Math.min(Math.abs(dx), moveRate);
    }
    this.x = Math.max(78, Math.min(turkey.x - 52, this.x));
  }
}
