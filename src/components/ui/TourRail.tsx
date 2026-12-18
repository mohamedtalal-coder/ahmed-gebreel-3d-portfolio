import { ChevronDown, ChevronUp } from 'lucide-react';
import { TOUR_STOPS } from '../scene/CameraRig';
import { UI_COPY } from '../../data/i18n';
import { useStudioStore } from '../../store/useStudioStore';

export function TourRail() {
  const { theme, lang, activeSection, setActiveSection } = useStudioStore();
  const isDay = theme === 'day';
  const t = UI_COPY[lang];

  const currentIdx = TOUR_STOPS.indexOf(activeSection);

  const stepBy = (delta: number) => {
    const nextIdx = Math.max(
      0,
      Math.min(TOUR_STOPS.length - 1, currentIdx + delta)
    );
    setActiveSection(TOUR_STOPS[nextIdx]);
  };

  return (
    <>
      {/* Desktop Vertical 6-Stop Tour Rail */}
      <nav
        aria-label="Studio Tour Stops"
        className="pointer-events-none fixed start-4 top-1/2 z-20 hidden -translate-y-1/2 sm:start-6 md:flex"
      >
        <div
          className={`pointer-events-auto flex flex-col items-center gap-1.5 rounded-2xl border p-2 shadow-lg backdrop-blur-md transition-colors duration-500 ${
            isDay
              ? 'border-white/75 bg-white/75 text-slate-800 shadow-slate-900/5'
              : 'border-white/10 bg-slate-950/72 text-slate-200 shadow-black/50'
          }`}
        >
          <button
            type="button"
            onClick={() => stepBy(-1)}
            disabled={currentIdx <= 0}
            className="flex h-7 w-7 items-center justify-center rounded-lg transition-opacity hover:bg-amber-500/15 disabled:opacity-30"
            aria-label="Previous zone"
          >
            <ChevronUp className="h-4 w-4" />
          </button>

          {TOUR_STOPS.map((stop, idx) => {
            const isCurrent = stop === activeSection;
            const label = stop === null ? t.tourOverview : t.tourZones[stop];
            return (
              <button
                key={stop ?? 'overview'}
                type="button"
                onClick={() => setActiveSection(stop)}
                className="group relative flex items-center justify-center p-1.5"
                aria-label={label}
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isCurrent
                      ? 'h-5 w-2 bg-amber-500 shadow-sm shadow-amber-500/50'
                      : isDay
                        ? 'h-2 w-2 bg-slate-400/70 group-hover:bg-slate-700'
                        : 'h-2 w-2 bg-slate-500/70 group-hover:bg-slate-200'
                  }`}
                />
                <span
                  className={`pointer-events-none absolute start-9 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-bold opacity-0 shadow-md transition-opacity group-hover:opacity-100 ${
                    isDay
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-950'
                  }`}
                >
                  {`0${idx + 1} · ${label}`}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => stepBy(1)}
            disabled={currentIdx >= TOUR_STOPS.length - 1}
            className="flex h-7 w-7 items-center justify-center rounded-lg transition-opacity hover:bg-amber-500/15 disabled:opacity-30"
            aria-label="Next zone"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </nav>
    </>
  );
}
