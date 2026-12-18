import type { SectionId, StudioLang } from '../store/useStudioStore';

export const UI_COPY: Record<
  StudioLang,
  {
    brand: string;
    role: string;
    dayLabel: string;
    nightLabel: string;
    langSwitch: string;
    orbitHint: string;
    heroBadge: string;
    heroHeadline: string;
    heroSubline: string;
    heroPlayDemo: string;
    heroPauseDemo: string;
    heroWatchVideo: string;
    heroStartTour: string;
    tourOverview: string;
    tourZones: Record<SectionId, string>;
    nav: Record<SectionId, string>;
  }
> = {
  en: {
    brand: 'Ahmed Gebreel',
    role: 'Professional Voice-Over Artist',
    dayLabel: 'Day Studio',
    nightLabel: 'Night Studio',
    langSwitch: 'عربي',
    orbitHint:
      'Scroll to tour 4 studio zones · Drag to orbit · Click balcony doors for Day / Night',
    heroBadge: 'Available for Recording · 24h Turnaround',
    heroHeadline: 'A Voice That Lingers in Memory — For a Greater Impact.',
    heroSubline:
      '150+ broadcast deliveries across Commercials, Documentaries, Audiobooks & IVR · Cairo, Egypt (Global Remote Studio).',
    heroPlayDemo: 'Studio Preview',
    heroPauseDemo: 'On Air · Pause',
    heroWatchVideo: 'Watch Real Demo',
    heroStartTour: 'Tour the Studio',
    tourOverview: 'Studio Loft Overview',
    tourZones: {
      reels: 'Glass Vocal Booth',
      projects: 'Clients & Services',
      reviews: 'Khamsat & Soundeals Reviews',
      about: 'Artist Bio & Neumann Gear',
      contact: 'Skyline Balcony · Book',
    },
    nav: {
      reels: 'Voice Reels',
      projects: 'Clients & Work',
      reviews: 'Reviews',
      about: 'About & Gear',
      contact: 'Book Now',
    },
  },
  ar: {
    brand: 'أحمد جبريل',
    role: 'معلّق صوتي محترف',
    dayLabel: 'استوديو النهار',
    nightLabel: 'استوديو الليل',
    langSwitch: 'EN',
    orbitHint:
      'مرّر للتجول بين 4 مناطق · اسحب للتدوير · اضغط على باب الشرفة للنهار والليل',
    heroBadge: 'متاح للتسجيل الفوري · تسليم خلال 24 ساعة',
    heroHeadline: 'صوت احترافي.. لرسالة أعمق وبصمة تدوم.',
    heroSubline:
      'أكثر من 150 مشروعاً صوتياً للإعلانات والوثائقيات والكتب الصوتية والرد الآلي من استوديو احترافي معزول.',
    heroPlayDemo: 'معاينة الاستوديو',
    heroPauseDemo: 'على الهواء · إيقاف',
    heroWatchVideo: 'شاهد عينة حقيقية',
    heroStartTour: 'ابدأ جولة الاستوديو',
    tourOverview: 'نظرة عامة على الاستوديو',
    tourZones: {
      reels: 'كبينة التسجيل الزجاجية',
      projects: 'العملاء والخدمات',
      reviews: 'تقييمات خمسات وسونديلز',
      about: 'عن أحمد وتجهيزات الاستوديو',
      contact: 'شرفة الاستوديو · احجز الآن',
    },
    nav: {
      reels: 'العينات الصوتية',
      projects: 'العملاء والأعمال',
      reviews: 'آراء العملاء',
      about: 'عني والمعدات',
      contact: 'احجز جلسة',
    },
  },
};
