class SoundEngine {
  static #instance = null;
  #audioCtx = null;
  #loopId = null;
  static LOOP_INTERVAL_MS = 1800;

  constructor() {
    if (SoundEngine.#instance) {
      throw new Error('Use SoundEngine.getInstance() — only one instance is allowed.');
    }
  }

  static getInstance() {
    if (!SoundEngine.#instance) {
      SoundEngine.#instance = new SoundEngine();
    }
    return SoundEngine.#instance;
  }

  start(soundType) {
    if (!soundType || soundType === 'None' || this.#loopId !== null) return;

    this.#playTone(soundType);
    this.#loopId = setInterval(() => this.#playTone(soundType), SoundEngine.LOOP_INTERVAL_MS);
  }

  stop() {
    if (this.#loopId !== null) {
      clearInterval(this.#loopId);
      this.#loopId = null;
    }
  }

  unlock() {
    const ctx = this.#getContext();
    if (ctx) ctx.resume().catch(() => {});
  }

  #getContext() {
    if (!this.#audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      this.#audioCtx = new AudioContextClass();
    }
    return this.#audioCtx;
  }

  #playTone(soundType) {
    const ctx = this.#getContext();
    if (!ctx) return;

    ctx.resume().catch(() => {});

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const t = ctx.currentTime;

    if (soundType === 'Radar') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(440, t + 0.18);
      gain.gain.setValueAtTime(0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.start(t);
      osc.stop(t + 0.45);
    } else {
      osc.type = 'square';
      osc.frequency.value = 440;
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
      osc.start(t);
      osc.stop(t + 0.30);
    }
  }
}

export default SoundEngine;
