// Player turkey entity: movement, coyote-time jump, flutter glide, stealth hiding, feather dash, and squash-and-stretch.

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
    this.pitchAngle = 0;
    this.footstepTimer = 0;
    this.flutterSoundTick = 0;
    this.flutterFeatherTick = 0;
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
      this.vy = Math.min(this.vy, -125);
      this.squashX = 1.34;
      this.squashY = 0.76;
      sound.playDash();
      particles.spawnFeathers(this.x - 16, this.y - 34, 14);
      particles.spawnPopup(this.x + 28, this.y - 118, 'FEATHER DASH!', '#ffe066', 0.95);
    }

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      this.vx = PHYSICS.dashSpeed * (moveDir < 0 ? -0.45 : 0.58);
      if (Math.random() < 0.45) {
        particles.spawnAfterimage(this.x, this.y, this.pitchAngle);
      }
    } else {
      const speed = this.ducking ? PHYSICS.moveSpeed * 0.45 : PHYSICS.moveSpeed;
      if (moveDir !== 0) {
        this.vx = moveDir * speed;
      } else {
        const drift = 360 - this.x;
        this.vx = Math.abs(drift) > 12 ? Math.sign(drift) * Math.min(115, Math.abs(drift) * 1.2) : 0;
      }
    }

    this.x += this.vx * dt;
    this.x = Math.max(150, Math.min(CANVAS_WIDTH * 0.58, this.x));

    if (this.onGround) {
      this.coyoteTimer = PHYSICS.coyoteTime;
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = PHYSICS.jumpVelocity;
      this.onGround = false;
      this.ducking = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squashX = 0.78;
      this.squashY = 1.3;
      sound.playJump();
      particles.spawnFeathers(this.x - 10, this.y - 16, 6);
      particles.spawnDust(this.x - 6, GROUND_Y, 5);
    }

    this.fluttering = !this.onGround && this.vy > 0 && input.jumpHeld && this.dashTimer <= 0;
    const grav = this.fluttering ? PHYSICS.flutterGravity : PHYSICS.gravity;
    const maxFall = this.fluttering ? PHYSICS.flutterMaxFall : PHYSICS.maxFallSpeed;

    if (this.dashTimer > 0) {
      this.vy += grav * 0.15 * dt;
    } else {
      this.vy = Math.min(maxFall, this.vy + grav * dt);
    }

    if (!input.jumpHeld && this.vy < -240) {
      this.vy *= 0.92;
    }

    if (this.fluttering) {
      this.wingFlap += dt * 30;
      this.flutterSoundTick += dt;
      this.flutterFeatherTick += dt;
      if (this.flutterSoundTick > 0.16) {
        this.flutterSoundTick = 0;
        sound.playFlutter();
      }
      if (this.flutterFeatherTick > 0.12) {
        this.flutterFeatherTick = 0;
        particles.spawnFeathers(this.x - 18, this.y - 26, 2);
      }
    } else {
      this.wingFlap += dt * (this.onGround ? 11 : 16);
    }

    this.y += this.vy * dt;

    if (this.y >= GROUND_Y) {
      if (!this.onGround && this.vy > 260) {
        this.squashX = 1.26;
        this.squashY = 0.78;
        particles.spawnDust(this.x, GROUND_Y, 5);
      }
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    // Running footstep dust puffs
    if (this.onGround && !this.ducking) {
      this.footstepTimer += dt;
      if (this.footstepTimer > 0.22) {
        this.footstepTimer = 0;
        particles.spawnDust(this.x - 12, GROUND_Y, 2);
      }
    }

    // Smooth body tilt for lively airborne & dash silhouette
    const targetPitch = this.dashTimer > 0
      ? 0.22
      : !this.onGround
        ? Math.max(-0.26, Math.min(0.18, this.vy * 0.00035))
        : this.ducking
          ? 0.08
          : 0.04;
    this.pitchAngle += (targetPitch - this.pitchAngle) * Math.min(1, dt * 12);

    // Check stealth hiding behind hay bales or under kitchen banquet tables
    const wasHidden = this.hidden;
    this.hidden = false;
    if (this.ducking) {
      for (const obs of obstacles) {
        if (obs.isCover && this.x > obs.x - 14 && this.x < obs.x + obs.w + 14) {
          this.hidden = true;
          break;
        }
      }
    }
    if (this.hidden && !wasHidden) {
      particles.spawnPopup(this.x, this.y - 108, 'HIDDEN!', '#a8f0c6', 0.95);
    }

    this.runCycle += dt * (this.dashTimer > 0 ? 24 : 14);
  }

  takeHit(sound, particles) {
    if (this.invulnTimer > 0 || this.dashTimer > 0) return false;
    this.lives = Math.max(0, this.lives - 1);
    this.invulnTimer = PHYSICS.invulnDuration;
    this.vy = -420;
    this.onGround = false;
    this.squashX = 1.36;
    this.squashY = 0.72;
    sound.playHit();
    particles.spawnFeathers(this.x, this.y - 36, 18);
    particles.spawnPopup(this.x + 24, this.y - 112, 'OUCH!', '#ff5c4d', 1.15);
    return true;
  }
}
