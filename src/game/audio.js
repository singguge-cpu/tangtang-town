class SoundManager {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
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

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.12, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPlant() {
    this.playTone(340, 0.09, 'triangle', 0.14, 0);
    this.playTone(480, 0.11, 'sine', 0.12, 0.06);
  }

  playWater() {
    this.playTone(520, 0.08, 'sine', 0.09, 0);
    this.playTone(680, 0.09, 'sine', 0.08, 0.05);
    this.playTone(840, 0.12, 'sine', 0.07, 0.1);
  }

  playHarvest() {
    this.playTone(523.25, 0.12, 'triangle', 0.13, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.13, 0.07);
    this.playTone(783.99, 0.18, 'sine', 0.14, 0.14);
  }

  playCoin() {
    this.playTone(987.77, 0.08, 'sine', 0.11, 0);
    this.playTone(1318.5, 0.16, 'sine', 0.12, 0.06);
  }

  playDoor() {
    this.playTone(440, 0.12, 'sine', 0.1, 0);
    this.playTone(554.37, 0.16, 'sine', 0.1, 0.09);
  }

  playWorkoutHit() {
    this.playTone(587.33, 0.09, 'triangle', 0.14, 0);
    this.playTone(880, 0.12, 'sine', 0.11, 0.05);
  }

  playWorkoutMiss() {
    this.playTone(220, 0.14, 'sawtooth', 0.07, 0);
  }

  playLevelUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.13, idx * 0.09);
    });
  }

  playClick() {
    this.playTone(620, 0.05, 'sine', 0.07, 0);
  }

  playHorn() {
    this.playTone(392, 0.16, 'sawtooth', 0.08, 0);
    this.playTone(493.88, 0.18, 'sawtooth', 0.08, 0.04);
  }

  playBell() {
    this.playTone(1396.9, 0.12, 'sine', 0.11, 0);
    this.playTone(1760, 0.18, 'sine', 0.1, 0.07);
  }

  playSiren() {
    this.playTone(660, 0.18, 'triangle', 0.1, 0);
    this.playTone(880, 0.22, 'triangle', 0.1, 0.16);
  }

  playTrainWhistle() {
    this.playTone(330, 0.38, 'triangle', 0.12, 0);
    this.playTone(415.3, 0.38, 'triangle', 0.11, 0);
    this.playTone(330, 0.45, 'triangle', 0.12, 0.44);
    this.playTone(415.3, 0.45, 'triangle', 0.11, 0.44);
  }

  playConstructionWork() {
    this.playTone(210, 0.14, 'sawtooth', 0.08, 0);
    this.playTone(280, 0.16, 'triangle', 0.1, 0.12);
    this.playTone(523.25, 0.14, 'sine', 0.1, 0.25);
  }
}

export const sound = new SoundManager();
