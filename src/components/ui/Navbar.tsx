import { Globe, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { UI_COPY } from '../../data/i18n';
import { ABOUT_DATA } from '../../data/portfolioData';
import { useStudioStore, type SectionId } from '../../store/useStudioStore';
import { ambientSoundscape } from '../../utils/ambientSoundscape';

const NAV_ITEMS: SectionId[] = ['reels', 'projects', 'reviews', 'about', 'contact'];

export function Navbar() {
  const {
    theme,
    lang,
    activeSection,
    ambientSoundOn,
    toggleTheme,
    toggleLang,
    toggleAmbientSound,
    setActiveSection,
  } = useStudioStore();

  const handleToggleAmbient = () => {
    const next = !ambientSoundOn;
    toggleAmbientSound();
    ambientSoundscape.setTheme(theme);
    ambientSoundscape.setEnabled(next);
  };

  const soundTooltip =
    lang === 'ar'
      ? ambientSoundOn
        ? 'أصوات الطبيعة المحيطة: مفعّلة'
        : 'أصوات الطبيعة المحيطة: صامت'
      : ambientSoundOn
        ? 'Natural Ambient Sound: On'
        : 'Natural Ambient Sound: Muted';

  const t = UI_COPY[lang];
  const isDay = theme === 'day';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 p-2.5 sm:p-5">
      <div
        className={`pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-2xl border px-3 py-2 shadow-lg backdrop-blur-md transition-colors duration-500 sm:gap-3 sm:px-4 sm:py-2.5 ${
          isDay
            ? 'border-white/70 bg-white/75 text-slate-900 shadow-slate-900/5'
            : 'border-white/10 bg-slate-950/70 text-slate-100 shadow-black/40'
        }`}
      >
        {/* Brand with Ahmed's Real Portrait */}
        <button
          type="button"
          onClick={() => setActiveSection(null)}
          className="flex items-center gap-2.5 text-start transition-opacity hover:opacity-80"
        >
          <img
            src={ABOUT_DATA.avatarUrl}
            alt={t.brand}
            className="h-9 w-9 rounded-xl border border-amber-400/50 object-cover shadow-sm"
          />
          <span className="leading-tight">
            <span className="block text-sm font-bold tracking-tight sm:text-base">
              {t.brand}
            </span>
            <span
              className={`block text-[11px] font-medium ${
                isDay ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              {t.role}
            </span>
          </span>
        </button>

        {/* Section Nav (Desktop) */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((id) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(isActive ? null : id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? isDay
                      ? 'bg-slate-900 text-white'
                      : 'bg-amber-400 text-slate-950'
                    : isDay
                      ? 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-950'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {t.nav[id]}
              </button>
            );
          })}
        </nav>

        {/* Controls: Ambient Sound + Language + Day/Night */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAmbient}
            title={soundTooltip}
            aria-label={soundTooltip}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-colors ${
              ambientSoundOn
                ? isDay
                  ? 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100'
                  : 'border-amber-400/30 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25'
                : isDay
                  ? 'border-slate-200 bg-white/80 text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/15 hover:text-white'
            }`}
          >
            {ambientSoundOn ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleLang}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              isDay
                ? 'border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-100'
                : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/15'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{t.langSwitch}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
              isDay
                ? 'bg-amber-500 text-white shadow-sm shadow-amber-500/30 hover:bg-amber-600'
                : 'bg-indigo-500/25 text-indigo-200 ring-1 ring-indigo-400/30 hover:bg-indigo-500/35'
            }`}
          >
            {isDay ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.dayLabel}</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.nightLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile Section Bar (all 5 tabs fit cleanly without scrollbar) */}
      <nav
        className={`pointer-events-auto mx-auto mt-1.5 flex max-w-6xl items-center justify-between gap-0.5 overflow-x-auto rounded-xl border px-1.5 py-1 shadow-md backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden ${
          isDay
            ? 'border-white/70 bg-white/75 text-slate-800'
            : 'border-white/10 bg-slate-950/70 text-slate-200'
        }`}
      >
        {NAV_ITEMS.map((id) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSection(isActive ? null : id)}
              className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold transition-all ${
                isActive
                  ? isDay
                    ? 'bg-slate-900 text-white'
                    : 'bg-amber-400 text-slate-950'
                  : isDay
                    ? 'text-slate-600 hover:bg-slate-900/5'
                    : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              {t.nav[id]}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
