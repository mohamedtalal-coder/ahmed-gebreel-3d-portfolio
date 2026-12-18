import { useEffect } from 'react';
import { StudioCanvas } from './components/scene/StudioCanvas';
import { HeroIntroCard } from './components/ui/HeroIntroCard';
import { MediaModals } from './components/ui/MediaModals';
import { MiniAudioPlayer } from './components/ui/MiniAudioPlayer';
import { Navbar } from './components/ui/Navbar';
import { SectionDrawer } from './components/ui/SectionDrawer';
import { StudioLoader } from './components/ui/StudioLoader';
import { TourRail } from './components/ui/TourRail';
import { UI_COPY } from './data/i18n';
import { useStudioStore } from './store/useStudioStore';

export function App() {
  const { lang, theme, activeTrackId } = useStudioStore();
  const t = UI_COPY[lang];
  const isDay = theme === 'day';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  return (
    <main className="relative h-screen w-screen overflow-hidden">
      <StudioCanvas />
      <StudioLoader />
      <Navbar />
      <TourRail />
      <HeroIntroCard />
      <SectionDrawer />
      <MiniAudioPlayer />
      <MediaModals />

      {/* Subtle bottom interaction hint on desktop (hidden on mobile & while audio player is open) */}
      {!activeTrackId && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-10 hidden justify-center px-4 md:flex">
          <div
            className={`rounded-full border px-4 py-1.5 text-xs font-medium backdrop-blur-md transition-colors duration-500 ${
              isDay
                ? 'border-white/70 bg-white/70 text-slate-700'
                : 'border-white/10 bg-slate-950/65 text-slate-300'
            }`}
          >
            {t.orbitHint}
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
