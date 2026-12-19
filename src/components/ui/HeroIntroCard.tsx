import { ArrowDown, Pause, Play } from 'lucide-react';
import { UI_COPY } from '../../data/i18n';
import { VOICE_REELS } from '../../data/portfolioData';
import { useStudioStore } from '../../store/useStudioStore';
import { studioAudio } from '../../utils/studioAudio';

export function HeroIntroCard() {
  const {
    theme,
    lang,
    activeSection,
    activeTrackId,
    isPlayingAudio,
    setActiveSection,
    setAudioState,
  } = useStudioStore();

  if (activeSection !== null) return null;

  const isDay = theme === 'day';
  const t = UI_COPY[lang];
  const leadReel = VOICE_REELS[0];
  const leadPlaying = activeTrackId === leadReel.id && isPlayingAudio;

  const handleToggleLeadDemo = () => {
    if (leadPlaying) {
      studioAudio.pause();
      setAudioState(leadReel.id, false);
    } else {
      studioAudio.play(leadReel);
      setAudioState(leadReel.id, true);
    }
  };

  return (
    <section
      className={`pointer-events-auto fixed inset-x-3 z-20 rounded-2xl border p-3.5 shadow-xl backdrop-blur-xl transition-all duration-500 sm:inset-x-auto sm:start-6 sm:max-w-sm sm:rounded-3xl sm:p-5 ${
        activeTrackId ? 'bottom-20 sm:bottom-20' : 'bottom-3 sm:bottom-16'
      } ${
        isDay
          ? 'border-white/80 bg-white/85 text-slate-900 shadow-slate-900/10'
          : 'border-white/15 bg-slate-950/82 text-slate-100 shadow-black/60'
      }`}
    >
      <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-500 sm:text-[11px]">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
        <span>{t.heroBadge}</span>
      </div>

      <h1 className="mt-1.5 text-sm font-extrabold leading-snug tracking-tight sm:mt-2 sm:text-lg">
        {t.heroHeadline}
      </h1>

      <p
        className={`mt-1 hidden text-xs leading-relaxed sm:block ${
          isDay ? 'text-slate-600' : 'text-slate-400'
        }`}
      >
        {t.heroSubline}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-2 sm:mt-3.5">
        <button
          type="button"
          onClick={handleToggleLeadDemo}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all active:scale-95 ${
            leadPlaying
              ? 'bg-red-500 text-white shadow-md shadow-red-500/30'
              : 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25 hover:bg-amber-400'
          }`}
        >
          {leadPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-current" />
          )}
          <span>{leadPlaying ? t.heroPauseDemo : t.heroPlayDemo}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('reels')}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
            isDay
              ? 'border-slate-300 bg-white/80 text-slate-800 hover:bg-slate-100'
              : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
          }`}
        >
          <span>{t.heroStartTour}</span>
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
