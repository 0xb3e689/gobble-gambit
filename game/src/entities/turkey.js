// Player turkey entity: movement, coyote-time jumping, wing flutter glide, stealth hiding, and feather dash.

import { GROUND_Y, PHYSICS, CANVAS_WIDTH } from '../engine/constants.js';

export class TurkeyPlayer {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 340;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.width = 54;
    this.height = 56;
    this.facing = 1;
    this.onGround = true;
    this.ducking = false;
    this.hidden = false;
    this.fluttering = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.invulnTimer = 0;
    this.lives = 3;
    this.maxLives = 3;
    this.runCycle = 0;
    this.wingFlap = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.flutterSoundTick = 0;
  }

  get hurtbox() {
    const h = this.ducking ? 34 : 46;
    const w = 36;
    return {
      x: this.x - w / 2,
      y: this.y - h,
      w,
      h,
    };
  }

  update(dt, input, obstacles, sound, particles) {
    this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);

    if (input.jumpPressed) {
      this.jumpBufferTimer = PHYSICS.jumpBuffer;
    }

    // Horizontal control
    let moveDir = 0;
    if (input.moveLeft) moveDir -= 1;
    if (input.moveRight) moveDir += 1;
    if (moveDir !== 0) this.facing = moveDir;

    this.ducking = this.onGround && input.duckHeld && this.dashTimer <= 0;

    // Feather dash (E / F / Mouse Click)
    if (input.dashPressed && this.dashCooldown <= 0) {
      this.dashTimer = PHYSICS.dashDuration;
      this.dashCooldown = PHYSICS.dashCooldown;
      this.ducking = false;
      this.vy = Math.min(this.vy, -120);
      this.squashX = 1.32;
      this.squashY = 0.78;
      sound.playDash();
      particles.spawnFeathers(this.x - 12, this.y - 30, 12);
      particles.spawnPopup(this.x + 10, this.y - 78, 'FEATHER DASH!', '#ffe066', 0.95);
    }

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      this.vx = PHYSICS.dashSpeed * (moveDir < 0 ? -0.45 : 0.58);
    } else {
      const speed = this.ducking ? PHYSICS.moveSpeed * 0.45 : PHYSICS.moveSpeed;
      if (moveDir !== 0) {
        this.vx = moveDir * speed;
      } else {
        // Gentle camera recentering toward x=360 so players keep generous sightline ahead
        const drift = 360 - this.x;
        this.vx = Math.abs(drift) > 12 ? Math.sign(drift) * Math.min(115, Math.abs(drift) * 1.2) : 0;
      }
    }

    this.x += this.vx * dt;
    this.x = Math.max(150, Math.min(CANVAS_WIDTH * 0.58, this.x));

    // Coyote-time & buffered jump
    if (this.onGround) {
      this.coyoteTimer = PHYSICS.coyoteTime;
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = PHYSICS.jumpVelocity;
      this.onGround = false;
      this.ducking = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squashX = 0.8;
      this.squashY = 1.28;
      sound.playJump();
      particles.spawnFeathers(this.x, this.y - 10, 4);
    }

    // Flutter glide when holding jump while falling
    this.fluttering = !this.onGround && this.vy > 0 && input.jumpHeld && this.dashTimer <= 0;
    const grav = this.fluttering ? PHYSICS.flutterGravity : PHYSICS.gravity;
    const maxFall = this.fluttering ? PHYSICS.flutterMaxFall : PHYSICS.maxFallSpeed;

    if (this.dashTimer > 0) {
      this.vy += grav * 0.15 * dt;
    } else {
      this.vy = Math.min(maxFall, this.vy + grav * dt);
    }

    // Variable jump release
    if (!input.jumpHeld && this.vy < -240) {
      this.vy *= 0.92;
    }

    if (this.fluttering) {
      this.wingFlap += dt * 28;
      this.flutterSoundTick += dt;
      if (this.flutterSoundTick > 0.16) {
        this.flutterSoundTick = 0;
        sound.playFlutter();
      }
    } else {
      this.wingFlap += dt * (this.onGround ? 10 : 14);
    }

    this.y += this.vy * dt;

    if (this.y >= GROUND_Y) {
      if (!this.onGround && this.vy > 280) {
        this.squashX = 1.24;
        this.squashY = 0.8;
      }
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    // Check stealth hiding behind hay bales, barrels, or under kitchen tables
    const wasHidden = this.hidden;
    this.hidden = false;
    if (this.ducking) {
      for (const obs of obstacles) {
        if (obs.isCover && this.x > obs.x - 10 && this.x < obs.x + obs.w + 10) {
          this.hidden = true;
          break;
        }
      }
    }
    if (this.hidden && !wasHidden) {
      particles.spawnPopup(this.x, this.y - 68, 'HIDDEN!', '#a8f0c6', 0.9);
    }

    this.runCycle += dt * (this.dashTimer > 0 ? 22 : 13);
  }

  takeHit(sound, particles) {
    if (this.invulnTimer > 0 || this.dashTimer > 0) return false;
    this.lives = Math.max(0, this.lives - 1);
    this.invulnTimer = PHYSICS.invulnDuration;
    this.vy = -420;
    this.onGround = false;
    this.squashX = 1.35;
    this.squashY = 0.72;
    sound.playHit();
    particles.spawnFeathers(this.x, this.y - 32, 16);
    particles.spawnPopup(this.x, this.y - 82, 'OUCH!', '#ff5c4d', 1.15);
    return true;
  }
}
