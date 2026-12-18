import type { VoiceReel } from '../data/portfolioData';

type ProgressListener = (progress: number, elapsedSec: number) => void;
type EndListener = () => void;

/**
 * Lightweight hybrid audio engine:
 * - Plays a real HTMLAudioElement when a track has a valid audioUrl in public/audio/
 * - Falls back seamlessly to a warm, pleasant Web Audio studio preview cadence
 *   so Voice Reels work out-of-the-box before real .mp3 files are uploaded.
 */
class StudioAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private synthNodes: AudioNode[] = [];
  private timerId: number | null = null;
  private startTime = 0;
  private durationSec = 15;
  private currentTrackId: string | null = null;
  private progressListener: ProgressListener | null = null;
  private endListener: EndListener | null = null;

  public subscribe(onProgress: ProgressListener, onEnd: EndListener) {
    this.progressListener = onProgress;
    this.endListener = onEnd;
  }

  public stop() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }

    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }

    this.synthNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped Web Audio nodes
      }
    });
    this.synthNodes = [];
    this.currentTrackId = null;
    this.progressListener?.(0, 0);
  }

  public play(reel: VoiceReel) {
    this.stop();
    this.currentTrackId = reel.id;
    this.durationSec = reel.durationSec;

    if (reel.audioUrl) {
      const audio = new Audio(reel.audioUrl);
      this.audioEl = audio;
      audio.addEventListener('ended', () => {
        this.stop();
        this.endListener?.();
      });
      audio.addEventListener('error', () => {
        // Fall back smoothly if the file isn't in public/audio/ yet
        this.startSynthPreview(reel);
      });
      audio
        .play()
        .then(() => {
          this.timerId = window.setInterval(() => {
            if (!this.audioEl) return;
            const dur = this.audioEl.duration || reel.durationSec;
            const cur = this.audioEl.currentTime;
            this.progressListener?.(Math.min(cur / dur, 1), cur);
          }, 100);
        })
        .catch(() => {
          this.startSynthPreview(reel);
        });
      return;
    }

    this.startSynthPreview(reel);
  }

  private startSynthPreview(reel: VoiceReel) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    if (AudioCtx) {
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }

      const ctx = this.audioCtx;
      const now = ctx.currentTime;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.exponentialRampToValueAtTime(0.065, now + 0.45);
      masterGain.gain.setValueAtTime(0.065, now + Math.max(0.6, reel.durationSec - 0.8));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + reel.durationSec);
      masterGain.connect(ctx.destination);

      // Gentle warm triad pad + subtle voice-cadence LFO modulation
      const ratios = [1, 1.25, 1.5];
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(2.2, now);
      lfoGain.gain.setValueAtTime(0.025, now);
      lfo.connect(lfoGain);
      lfoGain.connect(masterGain.gain);
      lfo.start(now);
      lfo.stop(now + reel.durationSec);

      this.synthNodes.push(masterGain, lfo, lfoGain);

      ratios.forEach((ratio, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(reel.previewBaseHz * ratio, now);
        oscGain.gain.setValueAtTime(idx === 0 ? 0.5 : 0.25, now);
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start(now);
        osc.stop(now + reel.durationSec);
        this.synthNodes.push(osc, oscGain);
      });
    }

    this.startTime = performance.now();
    this.timerId = window.setInterval(() => {
      const elapsedSec = (performance.now() - this.startTime) / 1000;
      if (elapsedSec >= this.durationSec) {
        this.stop();
        this.endListener?.();
        return;
      }
      this.progressListener?.(elapsedSec / this.durationSec, elapsedSec);
    }, 80);
  }

  public getCurrentTrackId() {
    return this.currentTrackId;
  }
}

export const studioAudio = new StudioAudioEngine();
