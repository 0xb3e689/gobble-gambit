// Biscuit the Barn Hound: energetic sniffing sidekick to Farmer Jeb who flushes Tom out of hiding if he camps too long.

import { GROUND_Y } from '../engine/constants.js';

export class BarnHound {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 204;
    this.y = GROUND_Y;
    this.state = 'BOUNDING'; // BOUNDING | SNIFFING | BARKING | CONFUSED
    this.stride = 0;
    this.sniffTimer = 0;
    this.barkCooldown = 3.5;
    this.tailWag = 0;
  }

  update(dt, turkey, farmer, sound, particles, objectives) {
    this.tailWag += dt * 16;
    this.barkCooldown = Math.max(0, this.barkCooldown - dt);

    if (turkey.hidden) {
      this.state = 'SNIFFING';
      this.stride += dt * 11;
      this.sniffTimer += dt;
      // Trot closer to the hiding cover to sniff Tom out
      const targetX = Math.max(farmer.x + 48, turkey.x - 62);
      const dx = targetX - this.x;
      if (Math.abs(dx) > 4) {
        this.x += Math.sign(dx) * Math.min(Math.abs(dx), 145 * dt);
      }
      if (this.sniffTimer > 0.7 && this.barkCooldown <= 0) {
        this.barkCooldown = 2.6;
        objectives.say('BISCUIT', 'search', "RUFF! HE'S IN THE COVER!", 2.4);
      }
      // If Tom camps hidden behind one spot for > 2.4s, Biscuit barks and alerts Farmer Jeb!
      if (this.sniffTimer > 2.4) {
        this.state = 'BARKING';
        this.sniffTimer = 0;
        farmer.suspicion = Math.min(1, farmer.suspicion + 0.45);
        sound.playAlert();
        particles.spawnPopup(this.x + 12, this.y - 84, 'RUFF! FOUND HIM!', '#ffe066', 0.92);
      }
    } else {
      this.sniffTimer = Math.max(0, this.sniffTimer - dt * 1.4);
      this.state = farmer.state === 'CORNERING' ? 'BARKING' : 'BOUNDING';
      this.stride += dt * (this.state === 'BARKING' ? 18 : 13);
      const leadOffset = farmer.state === 'CORNERING' ? 66 : 58;
      const targetX = Math.min(turkey.x - 74, farmer.x + leadOffset);
      const dx = targetX - this.x;
      if (Math.abs(dx) > 3) {
        this.x += Math.sign(dx) * Math.min(Math.abs(dx), 185 * dt);
      }
    }
    this.x = Math.max(122, Math.min(turkey.x - 54, this.x));
  }
}
