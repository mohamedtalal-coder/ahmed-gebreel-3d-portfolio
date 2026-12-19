import { create } from 'zustand';

export type StudioTheme = 'day' | 'night';
export type StudioLang = 'en' | 'ar';
export type SectionId = 'reels' | 'projects' | 'reviews' | 'about' | 'contact';

interface StudioState {
  theme: StudioTheme;
  lang: StudioLang;
  activeSection: SectionId | null;
  lampOverride: boolean | null;
  ambientSoundOn: boolean;
  isPlayingAudio: boolean;
  activeTrackId: string | null;
  reviewImageModal: string | null;
  toggleTheme: () => void;
  setTheme: (theme: StudioTheme) => void;
  toggleLang: () => void;
  setActiveSection: (section: SectionId | null) => void;
  toggleLamp: () => void;
  toggleAmbientSound: () => void;
  setAudioState: (trackId: string | null, playing: boolean) => void;
  setReviewImageModal: (src: string | null) => void;
}

export const useStudioStore = create<StudioState>((set) => ({
  theme: 'day',
  lang: 'ar',
  activeSection: null,
  lampOverride: null,
  ambientSoundOn: true,
  isPlayingAudio: false,
  activeTrackId: null,
  reviewImageModal: null,
  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === 'day' ? 'night' : 'day',
      lampOverride: null,
    })),
  setTheme: (theme) => set({ theme, lampOverride: null }),
  toggleLang: () =>
    set((state) => ({ lang: state.lang === 'en' ? 'ar' : 'en' })),
  setActiveSection: (section) => set({ activeSection: section }),
  toggleLamp: () =>
    set((state) => {
      const currentOn =
        state.lampOverride !== null
          ? state.lampOverride
          : state.theme === 'night';
      return { lampOverride: !currentOn };
    }),
  toggleAmbientSound: () =>
    set((state) => ({ ambientSoundOn: !state.ambientSoundOn })),
  setAudioState: (trackId, playing) =>
    set({ activeTrackId: trackId, isPlayingAudio: playing }),
  setReviewImageModal: (src) => set({ reviewImageModal: src }),
}));
