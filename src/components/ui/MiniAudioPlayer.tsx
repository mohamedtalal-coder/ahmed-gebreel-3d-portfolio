import { useEffect, useState } from 'react';
import { Pause, Play, Radio, X } from 'lucide-react';
import { VOICE_REELS } from '../../data/portfolioData';
import { useStudioStore } from '../../store/useStudioStore';
import { studioAudio } from '../../utils/studioAudio';

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function MiniAudioPlayer() {
  const { theme, lang, activeTrackId, isPlayingAudio, setAudioState } =
    useStudioStore();

  const [progress, setProgress] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    studioAudio.subscribe(
      (pct, sec) => {
        setProgress(pct);
        setElapsedSec(sec);
      },
      () => {
        const currentId = useStudioStore.getState().activeTrackId;
        setAudioState(currentId, false);
      }
    );
  }, [setAudioState]);

  if (!activeTrackId) return null;

  const track = VOICE_REELS.find((r) => r.id === activeTrackId);
  if (!track) return null;

  const isDay = theme === 'day';

  const handleTogglePlay = () => {
    if (isPlayingAudio) {
      studioAudio.stop();
      setAudioState(track.id, false);
    } else {
      studioAudio.play(track);
      setAudioState(track.id, true);
    }
  };

  const handleDismiss = () => {
    studioAudio.stop();
    setAudioState(null, false);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
      <div
        className={`pointer-events-auto flex w-full max-w-lg items-center gap-3 rounded-2xl border px-4 py-2.5 shadow-xl backdrop-blur-xl transition-colors ${
          isDay
            ? 'border-white/80 bg-white/90 text-slate-900 shadow-slate-900/10'
            : 'border-white/15 bg-slate-950/88 text-slate-100 shadow-black/60'
        }`}
      >
        <button
          type="button"
          onClick={handleTogglePlay}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
            isPlayingAudio
              ? 'bg-red-500 text-white shadow-sm shadow-red-500/40'
              : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
          }`}
          aria-label={isPlayingAudio ? 'Pause' : 'Play'}
        >
          {isPlayingAudio ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-bold">
              {track.title[lang]}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] opacity-75">
              {isPlayingAudio && (
                <span className="inline-flex items-center gap-1 font-sans font-bold text-red-500">
                  <Radio className="h-3 w-3 animate-pulse" />
                  ON AIR
                </span>
              )}
              <span>
                {formatTime(elapsedSec)} / {formatTime(track.durationSec)}
              </span>
            </span>
          </div>

          {/* Progress Bar */}
          <div
            className={`mt-1.5 h-1.5 w-full overflow-hidden rounded-full ${
              isDay ? 'bg-slate-200' : 'bg-white/15'
            }`}
          >
            <div
              className={`h-full rounded-full transition-all duration-100 ${
                isPlayingAudio ? 'bg-red-500' : 'bg-amber-500'
              }`}
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
            isDay
              ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              : 'text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
          aria-label="Close player"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
