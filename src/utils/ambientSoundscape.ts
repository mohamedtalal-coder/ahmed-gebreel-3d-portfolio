import type { StudioTheme } from '../store/useStudioStore';

/**
 * 100% Non-Musical Procedural Natural Soundscape Engine (Web Audio API):
 * - Day Studio: Gentle open-window morning breeze + occasional distant morning birds
 * - Night Studio: Calm closed-window midnight rain/air hush + subtle distant crickets
 *
 * Smoothly crossfades on Day <-> Night switch and auto-ducks whenever Ahmed's
 * voice demos or YouTube recordings are playing.
 */
class AmbientSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dayGain: GainNode | null = null;
  private nightGain: GainNode | null = null;
  private initialized = false;

  private enabled = false;
  private ducked = false;
  private theme: StudioTheme = 'day';
  private eventTimer: number | null = null;

  private ensureGraph() {
    if (this.initialized) return true;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Master gain (controls mute & auto-ducking)
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Separate Day & Night buses for smooth 1.1s crossfade
    const dayGain = ctx.createGain();
    dayGain.gain.setValueAtTime(this.theme === 'day' ? 1 : 0, ctx.currentTime);
    dayGain.connect(masterGain);
    this.dayGain = dayGain;

    const nightGain = ctx.createGain();
    nightGain.gain.setValueAtTime(
      this.theme === 'night' ? 1 : 0,
      ctx.currentTime
    );
    nightGain.connect(masterGain);
    this.nightGain = nightGain;

    // Generate a 4-second seamless pink/brown noise buffer for wind & night hush
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    // --- DAY LAYER: Soft Morning Daylight Breeze ---
    const dayNoise = ctx.createBufferSource();
    dayNoise.buffer = noiseBuffer;
    dayNoise.loop = true;

    const dayFilter = ctx.createBiquadFilter();
    dayFilter.type = 'bandpass';
    dayFilter.frequency.setValueAtTime(420, ctx.currentTime);
    dayFilter.Q.setValueAtTime(0.65, ctx.currentTime);

    // Slow breathing breeze modulation (~11s cycle)
    const breezeLfo = ctx.createOscillator();
    const breezeLfoGain = ctx.createGain();
    breezeLfo.frequency.setValueAtTime(0.09, ctx.currentTime);
    breezeLfoGain.gain.setValueAtTime(160, ctx.currentTime);
    breezeLfo.connect(breezeLfoGain);
    breezeLfoGain.connect(dayFilter.frequency);
    breezeLfo.start();

    const dayBreezeLevel = ctx.createGain();
    dayBreezeLevel.gain.setValueAtTime(0.22, ctx.currentTime);

    dayNoise.connect(dayFilter);
    dayFilter.connect(dayBreezeLevel);
    dayBreezeLevel.connect(dayGain);
    dayNoise.start();

    // --- NIGHT LAYER: Calm Closed-Window Night Air / Soft Distant Rain Hush ---
    const nightNoise = ctx.createBufferSource();
    nightNoise.buffer = noiseBuffer;
    nightNoise.loop = true;

    const nightFilter = ctx.createBiquadFilter();
    nightFilter.type = 'lowpass';
    nightFilter.frequency.setValueAtTime(340, ctx.currentTime);
    nightFilter.Q.setValueAtTime(0.5, ctx.currentTime);

    const nightHushLevel = ctx.createGain();
    nightHushLevel.gain.setValueAtTime(0.32, ctx.currentTime);

    nightNoise.connect(nightFilter);
    nightFilter.connect(nightHushLevel);
    nightHushLevel.connect(nightGain);
    nightNoise.start();

    this.initialized = true;
    this.scheduleNextNatureEvent();
    return true;
  }

  private scheduleNextNatureEvent() {
    if (this.eventTimer !== null) {
      window.clearTimeout(this.eventTimer);
    }

    const delayMs =
      this.theme === 'day'
        ? 2400 + Math.random() * 3400
        : 3200 + Math.random() * 4000;

    this.eventTimer = window.setTimeout(() => {
      if (this.enabled && !this.ducked && this.ctx && this.ctx.state === 'running') {
        if (this.theme === 'day') {
          this.triggerMorningBird();
        } else {
          this.triggerNightCricket();
        }
      }
      this.scheduleNextNatureEvent();
    }, delayMs);
  }

  /**
   * Short, organic, non-musical morning bird chirp (2-3 gentle frequency-swept trills).
   */
  private triggerMorningBird() {
    if (!this.ctx || !this.dayGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const syllables = Math.random() > 0.45 ? 2 : 3;
    const baseFreq = 2500 + Math.random() * 1100;

    const panner =
      typeof ctx.createStereoPanner === 'function'
        ? ctx.createStereoPanner()
        : null;
    if (panner) {
      panner.pan.setValueAtTime((Math.random() - 0.5) * 1.1, now);
      panner.connect(this.dayGain);
    }
    const targetNode = panner ?? this.dayGain;

    for (let i = 0; i < syllables; i++) {
      const t0 = now + i * (0.14 + Math.random() * 0.05);
      const dur = 0.08 + Math.random() * 0.05;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';

      // Natural upward-then-downward bird inflection
      const startF = baseFreq + (Math.random() - 0.5) * 280;
      const peakF = startF + (Math.random() > 0.35 ? 620 : -450);
      osc.frequency.setValueAtTime(startF, t0);
      osc.frequency.exponentialRampToValueAtTime(peakF, t0 + dur * 0.55);
      osc.frequency.exponentialRampToValueAtTime(startF * 0.92, t0 + dur);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.026, t0 + dur * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(gain);
      gain.connect(targetNode);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }
  }

  /**
   * Quiet, calm distant evening cricket chirp (amplitude-pulsed natural trill).
   */
  private triggerNightCricket() {
    if (!this.ctx || !this.nightGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const pulses = 3;
    const carrierFreq = 4050 + Math.random() * 240;

    const panner =
      typeof ctx.createStereoPanner === 'function'
        ? ctx.createStereoPanner()
        : null;
    if (panner) {
      panner.pan.setValueAtTime((Math.random() - 0.5) * 1.2, now);
      panner.connect(this.nightGain);
    }
    const targetNode = panner ?? this.nightGain;

    for (let p = 0; p < pulses; p++) {
      const t0 = now + p * 0.24;
      const dur = 0.14;

      const osc = ctx.createOscillator();
      const pulseLfo = ctx.createOscillator();
      const pulseLfoGain = ctx.createGain();
      const env = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(carrierFreq, t0);

      // Rapid natural wing-rub modulation (~36 Hz)
      pulseLfo.frequency.setValueAtTime(36, t0);
      pulseLfoGain.gain.setValueAtTime(0.006, t0);
      pulseLfo.connect(pulseLfoGain);
      pulseLfoGain.connect(env.gain);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.011, t0 + 0.02);
      env.gain.setValueAtTime(0.011, t0 + dur - 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(env);
      env.connect(targetNode);

      osc.start(t0);
      pulseLfo.start(t0);
      osc.stop(t0 + dur + 0.02);
      pulseLfo.stop(t0 + dur + 0.02);
    }
  }

  private applyMasterLevel() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.enabled && !this.ducked ? 0.85 : 0.0001;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.masterGain.gain.value),
      now
    );
    this.masterGain.gain.linearRampToValueAtTime(
      target,
      now + (target > 0.01 ? 0.65 : 0.35)
    );
  }

  public isRunning(): boolean {
    return this.ctx?.state === 'running';
  }

  /**
   * Attempts to initialize and resume Web Audio. Returns true once AudioContext
   * is actively running (so gesture listeners know it's safe to detach).
   */
  public async tryStart(): Promise<boolean> {
    if (!this.enabled) return false;
    if (!this.ensureGraph() || !this.ctx) return false;

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }

    if (this.ctx.state === 'running') {
      this.applyMasterLevel();
      return true;
    }

    return false;
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (enabled) {
      if (!this.ensureGraph() || !this.ctx) return;
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().then(() => {
          this.applyMasterLevel();
        });
      }
    }
    this.applyMasterLevel();
  }

  public setTheme(theme: StudioTheme) {
    this.theme = theme;
    if (!this.ctx || !this.dayGain || !this.nightGain) return;
    const now = this.ctx.currentTime;

    this.dayGain.gain.cancelScheduledValues(now);
    this.dayGain.gain.setValueAtTime(this.dayGain.gain.value, now);
    this.dayGain.gain.linearRampToValueAtTime(
      theme === 'day' ? 1 : 0,
      now + 1.1
    );

    this.nightGain.gain.cancelScheduledValues(now);
    this.nightGain.gain.setValueAtTime(this.nightGain.gain.value, now);
    this.nightGain.gain.linearRampToValueAtTime(
      theme === 'night' ? 1 : 0,
      now + 1.1
    );
  }

  public setDucked(ducked: boolean) {
    this.ducked = ducked;
    this.applyMasterLevel();
  }
}

export const ambientSoundscape = new AmbientSoundscapeEngine();
