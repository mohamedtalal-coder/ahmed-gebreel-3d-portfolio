import { useEffect, useRef } from 'react';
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
import { ambientSoundscape } from './utils/ambientSoundscape';

export function App() {
  const {
    lang,
    theme,
    activeTrackId,
    isPlayingAudio,
    youtubeModal,
    ambientSoundOn,
  } = useStudioStore();
  const t = UI_COPY[lang];
  const isDay = theme === 'day';
  const audioUnlockedRef = useRef(false);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Start natural ambient soundscape automatically if permitted, or reliably unlock
  // on the very first valid user gesture (click / pointerup / touchend / keydown)
  // in capture phase so stopPropagation() on 3D meshes or buttons never blocks it.
  useEffect(() => {
    const events: Array<keyof WindowEventMap> = [
      'click',
      'pointerup',
      'touchend',
      'keydown',
    ];

    const detach = () => {
      events.forEach((evt) =>
        window.removeEventListener(evt, attemptUnlock, true)
      );
    };

    const attemptUnlock = () => {
      const state = useStudioStore.getState();
      if (!state.ambientSoundOn) return;

      ambientSoundscape.setTheme(state.theme);
      ambientSoundscape.setEnabled(true);
      void ambientSoundscape.tryStart().then((running) => {
        if (running) {
          audioUnlockedRef.current = true;
          detach();
        }
      });
    };

    // IMPORTANT for Brave & Safari strict autoplay: do NOT create AudioContext on page mount
    // before a real user gesture—wait cleanly for the first click, tap, or keypress anywhere.
    events.forEach((evt) =>
      window.addEventListener(evt, attemptUnlock, { capture: true, passive: true })
    );

    return detach;
  }, []);

  // Sync manual mute/unmute toggle
  useEffect(() => {
    if (!audioUnlockedRef.current && ambientSoundOn && !ambientSoundscape.isRunning()) {
      return;
    }
    ambientSoundscape.setEnabled(ambientSoundOn);
  }, [ambientSoundOn]);

  // Smoothly crossfade Day (morning breeze + birds) <-> Night (calm night air + crickets)
  useEffect(() => {
    ambientSoundscape.setTheme(theme);
  }, [theme]);

  // Automatically duck ambient sound while Ahmed's voice demos or YouTube videos play
  useEffect(() => {
    ambientSoundscape.setDucked(isPlayingAudio || Boolean(youtubeModal));
  }, [isPlayingAudio, youtubeModal]);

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
