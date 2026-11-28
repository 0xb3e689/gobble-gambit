// Procedural Web Audio API synthesizer for Gobble Gambit (zero external audio files).

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.beatIndex = 0;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'triangle', gain = 0.12, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playGobble() {
    const pitches = [520, 410, 580, 390, 490];
    pitches.forEach((p, idx) => {
      this.playTone({
        freq: p,
        endFreq: p * 0.84,
        duration: 0.055,
        type: 'sawtooth',
        gain: 0.06,
        delay: idx * 0.045,
      });
    });
  }

  playJump() {
    this.playTone({ freq: 270, endFreq: 560, duration: 0.13, type: 'triangle', gain: 0.11 });
  }

  playFlutter() {
    this.playTone({ freq: 340, endFreq: 260, duration: 0.06, type: 'sine', gain: 0.045 });
  }

  playDash() {
    this.playTone({ freq: 620, endFreq: 220, duration: 0.16, type: 'sawtooth', gain: 0.08 });
    this.playGobble();
  }

  playCollect(isGolden = false) {
    if (isGolden) {
      this.playTone({ freq: 587, endFreq: 880, duration: 0.12, type: 'triangle', gain: 0.12 });
      this.playTone({ freq: 880, endFreq: 1175, duration: 0.16, type: 'triangle', gain: 0.12, delay: 0.08 });
    } else {
      this.playTone({ freq: 523, endFreq: 784, duration: 0.1, type: 'triangle', gain: 0.09 });
    }
  }

  playCloseCall() {
    this.playTone({ freq: 660, endFreq: 990, duration: 0.11, type: 'sine', gain: 0.1 });
  }

  playAlert() {
    this.playTone({ freq: 310, endFreq: 480, duration: 0.12, type: 'square', gain: 0.07 });
    this.playTone({ freq: 480, endFreq: 620, duration: 0.14, type: 'square', gain: 0.07, delay: 0.09 });
  }

  playKnifeWhoosh() {
    this.playTone({ freq: 920, endFreq: 240, duration: 0.12, type: 'sawtooth', gain: 0.05 });
  }

  playHit() {
    this.playTone({ freq: 190, endFreq: 65, duration: 0.24, type: 'sawtooth', gain: 0.15 });
    this.playTone({ freq: 310, endFreq: 110, duration: 0.18, type: 'square', gain: 0.08, delay: 0.04 });
  }

  playVictory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      this.playTone({ freq: n, duration: 0.2, type: 'triangle', gain: 0.12, delay: i * 0.11 });
    });
  }

  updateMusic(dt, isPlaying, stageId, isChased) {
    if (!isPlaying || this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const tempo = isChased ? 0.16 : 0.22 - stageId * 0.015;
    this.musicTimer += dt;
    if (this.musicTimer < tempo) return;
    this.musicTimer -= tempo;

    // Rustic autumn bluegrass-style bass + pluck pattern (pentatonic D major)
    const bassLine = [146.8, 220.0, 164.8, 220.0, 146.8, 196.0, 220.0, 164.8];
    const pluckLine = [587.3, 0, 659.2, 739.9, 880.0, 0, 739.9, 659.2];
    const idx = this.beatIndex % bassLine.length;
    this.playTone({ freq: bassLine[idx], duration: 0.11, type: 'triangle', gain: 0.032 });
    const pluck = pluckLine[idx];
    if (pluck > 0) {
      this.playTone({ freq: pluck, endFreq: pluck * 0.99, duration: 0.08, type: 'sine', gain: 0.025 });
    }
    this.beatIndex += 1;
  }
}
