import type { VoiceReel } from '../data/portfolioData';

type ProgressListener = (
  progress: number,
  elapsedSec: number,
  durationSec: number
) => void;
type EndListener = () => void;

/**
 * Pure native HTML5 Audio controller for Ahmed Gebreel's real voice-over recordings
 * in public/audio/*.mp3. Supports play, pause/resume from exact timestamp, seeking,
 * and clean progress updates for both SectionDrawer and MiniAudioPlayer.
 */
class StudioAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private currentTrackId: string | null = null;
  private fallbackDuration = 30;
  private progressListeners = new Set<ProgressListener>();
  private endListeners = new Set<EndListener>();

  public subscribe(onProgress: ProgressListener, onEnd: EndListener) {
    this.progressListeners.add(onProgress);
    this.endListeners.add(onEnd);
    return () => {
      this.progressListeners.delete(onProgress);
      this.endListeners.delete(onEnd);
    };
  }

  private emitProgress() {
    if (!this.audioEl) {
      this.progressListeners.forEach((fn) => fn(0, 0, this.fallbackDuration));
      return;
    }
    const dur =
      Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0
        ? this.audioEl.duration
        : this.fallbackDuration;
    const cur = this.audioEl.currentTime || 0;
    const pct = dur > 0 ? Math.min(cur / dur, 1) : 0;
    this.progressListeners.forEach((fn) => fn(pct, cur, dur));
  }

  public play(reel: VoiceReel) {
    // Resume seamlessly if toggling the same paused track
    if (this.audioEl && this.currentTrackId === reel.id) {
      void this.audioEl.play();
      return;
    }

    this.stop();
    this.currentTrackId = reel.id;
    this.fallbackDuration = reel.durationSec;

    const audio = new Audio(reel.audioUrl);
    audio.preload = 'metadata';
    this.audioEl = audio;

    audio.addEventListener('timeupdate', () => this.emitProgress());
    audio.addEventListener('loadedmetadata', () => this.emitProgress());
    audio.addEventListener('ended', () => {
      if (this.audioEl) {
        this.audioEl.currentTime = 0;
      }
      this.emitProgress();
      this.endListeners.forEach((fn) => fn());
    });

    void audio.play();
  }

  public pause() {
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  public seek(progress0to1: number) {
    if (!this.audioEl) return;
    const dur =
      Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0
        ? this.audioEl.duration
        : this.fallbackDuration;
    const clamped = Math.max(0, Math.min(1, progress0to1));
    this.audioEl.currentTime = clamped * dur;
    this.emitProgress();
  }

  public stop() {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl.src = '';
      this.audioEl = null;
    }
    this.currentTrackId = null;
    this.emitProgress();
  }

  public getCurrentTrackId() {
    return this.currentTrackId;
  }
}

export const studioAudio = new StudioAudioEngine();
