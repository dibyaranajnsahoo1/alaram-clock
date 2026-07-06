/**
 * @fileoverview SoundEngine — encapsulated alarm-sound playback.
 *
 * Implements the Singleton pattern so only one AudioContext is ever created
 * (browsers cap the number of contexts per page).
 *
 * Usage:
 *   SoundEngine.getInstance().start('Radar');
 *   SoundEngine.getInstance().stop();
 *
 * @module utils/SoundEngine
 */

/**
 * @class SoundEngine
 *
 * Manages Web Audio API lifecycle for alarm tones.
 *
 * Design decisions:
 *  - Lazy AudioContext creation avoids autoplay-policy errors on load.
 *  - ctx.resume() is called before each tone to recover from browser suspension.
 *  - A private #loopId interval repeats the tone; stop() clears it.
 *  - Sound shapes are defined per-type so adding new sounds is easy.
 */
class SoundEngine {
  /** @type {SoundEngine|null} */
  static #instance = null;

  /** @type {AudioContext|null} */
  #audioCtx = null;

  /** @type {number|null} */
  #loopId = null;

  /** Interval between tone bursts (ms) */
  static LOOP_INTERVAL_MS = 1800;

  /**
   * Private constructor — use SoundEngine.getInstance() instead.
   */
  constructor() {
    if (SoundEngine.#instance) {
      throw new Error('Use SoundEngine.getInstance() — only one instance is allowed.');
    }
  }

  /* ── Public API ───────────────────────────────────────────────────────── */

  /**
   * Return the single SoundEngine instance, creating it on first call.
   * @returns {SoundEngine}
   */
  static getInstance() {
    if (!SoundEngine.#instance) {
      SoundEngine.#instance = new SoundEngine();
    }
    return SoundEngine.#instance;
  }

  /**
   * Start looping the alarm sound at LOOP_INTERVAL_MS intervals.
   * Calling start() while already playing is safe (no-op).
   *
   * @param {'None'|'Radar'|'Beep'} soundType
   */
  start(soundType) {
    if (!soundType || soundType === 'None' || this.#loopId !== null) return;

    this.#playTone(soundType);
    this.#loopId = setInterval(
      () => this.#playTone(soundType),
      SoundEngine.LOOP_INTERVAL_MS
    );
  }

  /**
   * Stop any currently running alarm sound loop immediately.
   */
  stop() {
    if (this.#loopId !== null) {
      clearInterval(this.#loopId);
      this.#loopId = null;
    }
  }

  /**
   * Attempt to unlock the AudioContext on the first user gesture.
   * Call this once from a global click handler to satisfy browser
   * autoplay policies before an alarm fires automatically.
   */
  unlock() {
    const ctx = this.#getContext();
    if (ctx) ctx.resume().catch(() => {});
  }

  /* ── Private helpers ──────────────────────────────────────────────────── */

  /**
   * Lazily create (or reuse) the AudioContext.
   * @returns {AudioContext|null}
   */
  #getContext() {
    if (!this.#audioCtx) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      this.#audioCtx = new AudioContextClass();
    }
    return this.#audioCtx;
  }

  /**
   * Synthesise and play a single short tone burst.
   * Each sound type has its own oscillator settings:
   *   - 'Radar' → descending sine-wave sweep (880 Hz → 440 Hz)
   *   - 'Beep'  → flat square-wave pulse (440 Hz)
   *
   * @param {'Radar'|'Beep'} soundType
   */
  #playTone(soundType) {
    const ctx = this.#getContext();
    if (!ctx) return;

    // Resume in case the context was suspended by the browser
    ctx.resume().catch(() => {});

    const osc  = ctx.createOscillator();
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
      // Beep — square wave, short and sharp
      osc.type          = 'square';
      osc.frequency.value = 440;
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
      osc.start(t);
      osc.stop(t + 0.30);
    }
  }
}

export default SoundEngine;
