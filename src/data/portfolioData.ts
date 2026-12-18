import type { StudioLang } from '../store/useStudioStore';

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface VoiceReel {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  category: LocalizedText;
  languageTag: LocalizedText;
  durationLabel: string;
  durationSec: number;
  youtubeId?: string;
  youtubeUrl?: string;
  audioUrl?: string;
  previewBaseHz: number;
}

export interface NotableClient {
  id: string;
  name: LocalizedText;
  field: LocalizedText;
  note: LocalizedText;
}

export interface VoiceService {
  id: string;
  title: LocalizedText;
  desc: LocalizedText;
  turnaround: LocalizedText;
  startingRate: LocalizedText;
}

export interface ClientReview {
  id: string;
  author: LocalizedText;
  role: LocalizedText;
  platform: 'Khamsat' | 'Soundeals';
  rating: number;
  image: string;
  quote: LocalizedText;
}

export interface StudioGearItem {
  name: string;
  category: LocalizedText;
}

export interface PlatformProfile {
  name: string;
  url: string;
  iconSrc: string;
  highlight?: boolean;
}

export const VOICE_REELS: VoiceReel[] = [
  {
    id: 'demo-1',
    title: {
      en: 'Arabic Luxury Perfume — "Aura of Elegance"',
      ar: 'إعلان عطور براند عربي — "سحر الحضور"',
    },
    description: {
      en: 'Dynamic commercial voiceover produced for MSC Digital Marketing (UAE).',
      ar: 'تعليق صوتي إعلاني بالفصحى البيضاء لصالح شركة MSC للتسويق بالإمارات.',
    },
    category: { en: 'Commercial', ar: 'إعلاني' },
    languageTag: { en: 'White Standard / Egyptian', ar: 'فصحى بيضاء / مصري' },
    durationLabel: '00:45',
    durationSec: 18,
    youtubeId: 'M0cemoslm7Q',
    youtubeUrl: 'https://youtu.be/M0cemoslm7Q?si=FblXR9-4HQRWL9fA',
    previewBaseHz: 220,
  },
  {
    id: 'demo-2',
    title: {
      en: 'Historical Narration: Epochs of Civilization',
      ar: 'سرد وثائقي: تاريخ الأندلس وحضارة القرون',
    },
    description: {
      en: 'Cinematic documentary narration on ancient history & wildlife in resonant diction.',
      ar: 'تعليق صوتي وثائقي رصين عن عالم الحيوانات البرية وتاريخ الحضارات.',
    },
    category: { en: 'Documentary', ar: 'وثائقي وسردي' },
    languageTag: { en: 'Classical Arabic', ar: 'فصحى رصينة' },
    durationLabel: '01:20',
    durationSec: 20,
    youtubeId: 'ZZBHVVxUJGk',
    youtubeUrl: 'https://youtu.be/ZZBHVVxUJGk?si=ktF5R9iDd77Emg6T',
    previewBaseHz: 174.61,
  },
  {
    id: 'demo-3',
    title: {
      en: 'Hospital Network & Healthcare Call Tree',
      ar: 'شجرة الاتصال لمجموعة مستشفيات ومراكز طبية',
    },
    description: {
      en: 'Authoritative, courteous telephone IVR prompts building trust from the first ring.',
      ar: 'تعليق صوتي للرد الآلي الهاتفي يعزز احترافية وموثوقية المؤسسات الطبية.',
    },
    category: { en: 'Corporate IVR', ar: 'رد آلي IVR' },
    languageTag: { en: 'Formal Standard Arabic', ar: 'فصحى رسمية' },
    durationLabel: '00:35',
    durationSec: 15,
    youtubeId: 'Lrlueyb4g98',
    youtubeUrl: 'https://youtu.be/Lrlueyb4g98?si=FQ5EfDLgPrEHkZ7b',
    previewBaseHz: 246.94,
  },
  {
    id: 'demo-4',
    title: {
      en: 'FinTech Startup Digital Platform Showcase',
      ar: 'فيديو تعريفي لشركة تقنية مالية (FinTech)',
    },
    description: {
      en: 'Vibrant, contemporary pacing tailored for digital apps and fintech innovators.',
      ar: 'نبرة صوتية حيوية وعصرية تناسب شركات التكنولوجيا وتطبيقات الهاتف الذكية.',
    },
    category: { en: 'Corporate Explainer', ar: 'فيديو تعريفي' },
    languageTag: { en: 'Egyptian / MSA', ar: 'مصري / فصحى' },
    durationLabel: '01:05',
    durationSec: 16,
    youtubeId: 'M0cemoslm7Q',
    youtubeUrl: 'https://youtu.be/M0cemoslm7Q',
    previewBaseHz: 261.63,
  },
  {
    id: 'demo-5',
    title: {
      en: 'Epic Literary Drama & Audiobook Narration',
      ar: 'رواية درامية وكتاب صوتي — الفصل الأول',
    },
    description: {
      en: 'Immersive multi-character voicing, nuanced pacing, and captivating narrative atmosphere.',
      ar: 'تقمص متقن وتلوين صوتي سردي يحافظ على تفاعل المستمع عبر فصول الرواية.',
    },
    category: { en: 'Audiobooks', ar: 'كتب صوتية' },
    languageTag: { en: 'Modern Standard Arabic', ar: 'العربية الفصحى' },
    durationLabel: '02:10',
    durationSec: 18,
    youtubeId: 'ZZBHVVxUJGk',
    youtubeUrl: 'https://youtu.be/ZZBHVVxUJGk',
    previewBaseHz: 196,
  },
];

export const NOTABLE_CLIENTS: NotableClient[] = [
  {
    id: 'client-1',
    name: {
      en: 'Egyptian Ambulance Pharmacies',
      ar: 'صيدليات الإسعاف المصرية',
    },
    field: { en: 'Healthcare & Pharmacy', ar: 'قطاع الرعاية والصيدلة' },
    note: { en: 'National IVR & Promotional', ar: 'رد آلي وحملات ترويجية' },
  },
  {
    id: 'client-2',
    name: {
      en: 'Sahara Emirates Iron & Steel',
      ar: 'شركة صحاري الإمارات للحديد والصلب',
    },
    field: { en: 'Industrial & Metallurgy', ar: 'قطاع صناعي واستثماري' },
    note: { en: 'Corporate Documentary', ar: 'فيلم وثائقي تعريفي' },
  },
  {
    id: 'client-3',
    name: {
      en: 'Core Istanbul Advertising',
      ar: 'شركة كور اسطنبول للدعاية والإعلان',
    },
    field: { en: 'Media & Production', ar: 'دعاية وإنتاج إعلامي' },
    note: { en: 'TV Ads & Motion Graphics', ar: 'إعلانات وموشن جرافيك' },
  },
  {
    id: 'client-4',
    name: {
      en: 'MSC Digital Marketing (UAE)',
      ar: 'شركة MSC للتسويق الرقمي بالإمارات',
    },
    field: { en: 'Digital Marketing Agency', ar: 'وكالة تسويق رقمي' },
    note: { en: 'Commercial Campaigns', ar: 'حملات إعلانية تجارية' },
  },
  {
    id: 'client-5',
    name: {
      en: 'Skills Real Estate Investment',
      ar: 'شركة Skills للاستثمار العقاري',
    },
    field: { en: 'Real Estate Development', ar: 'تطوير واستثمار عقاري' },
    note: { en: 'Promotional Launch Reels', ar: 'إعلانات إطلاق عقارية' },
  },
  {
    id: 'client-6',
    name: {
      en: 'Savage Wild on YouTube',
      ar: 'قناة Savage Wild على يوتيوب',
    },
    field: { en: 'Documentary & Digital Media', ar: 'إنتاج وثائقي ورقمي' },
    note: { en: 'Nature Documentaries', ar: 'أفلام وثائقية للطبيعة' },
  },
];

export const VOICE_SERVICES: VoiceService[] = [
  {
    id: 'srv-commercials',
    title: {
      en: 'Commercials & Motion Graphics',
      ar: 'إعلانات تلفزيونية وموشن جرافيك',
    },
    desc: {
      en: 'Energetic, persuasive marketing rhythm with broadcast mastering & multiple tone takes.',
      ar: 'نبرة حيوية وإيقاع تسويقي مؤثر مع ماسترنج احترافي وعدة خيارات للأداء.',
    },
    turnaround: { en: '12 – 24 Hours', ar: '12 – 24 ساعة' },
    startingRate: { en: 'From $120', ar: 'تبدأ من $120' },
  },
  {
    id: 'srv-dubbing',
    title: {
      en: 'Documentary & Narrative Dubbing',
      ar: 'الأفلام الوثائقية والدوبلاج السردي',
    },
    desc: {
      en: 'Rich, calm storytelling in pristine classical diction synced cleanly to picture.',
      ar: 'سرد معرفي مشوق بلغة فصحى نقية وأسلوب وثائقي متزامن مع الصورة.',
    },
    turnaround: { en: '24 – 48 Hours', ar: '24 – 48 ساعة' },
    startingRate: { en: 'From $140', ar: 'تبدأ من $140' },
  },
  {
    id: 'srv-ivr',
    title: {
      en: 'Interactive Voice Response (IVR)',
      ar: 'الرد الآلي الهاتفي للشركات (IVR)',
    },
    desc: {
      en: 'Courteous, authoritative call-tree prompts sliced and formatted for telephony.',
      ar: 'رسائل هاتفية وقورة مقسمة وجاهزة مباشرة لأنظمة السنترال وخدمة العملاء.',
    },
    turnaround: { en: '24 Hours', ar: 'خلال 24 ساعة' },
    startingRate: { en: 'From $80', ar: 'تبدأ من $80' },
  },
  {
    id: 'srv-audiobooks',
    title: {
      en: 'Audiobooks & Literary Drama',
      ar: 'الكتب الصوتية والروايات الأدبية',
    },
    desc: {
      en: 'ACX/Audible-compliant narration with character nuance across full chapters.',
      ar: 'تسجيل كتب صوتية بمعايير ACX/Audible العالمية مع تلوين شخصيات متقن.',
    },
    turnaround: { en: 'Per Schedule', ar: 'حسب جدول الكتاب' },
    startingRate: { en: 'From $150 / PFH', ar: 'من $150 / ساعة منجزة' },
  },
];

export const PLATFORM_RATINGS = [
  {
    platform: 'Khamsat',
    icon: '/assets/images/Khamsat.png',
    score: '5.0 ★',
    count: { en: '80+ Completed Orders', ar: '+80 خدمة مكتملة' },
    url: 'https://khamsat.com/user/ahmad_gebreel',
  },
  {
    platform: 'Soundeals',
    icon: '/assets/images/Soundeal.jpg',
    score: '4.9 ★',
    count: { en: 'Verified Top Talent', ar: 'موهبة صوتية موثقة' },
    url: 'https://soundeals.com/user/64cf9a5b248b5',
  },
];

export const CLIENT_REVIEWS: ClientReview[] = [
  {
    id: 'rev-1',
    author: { en: 'Khamsat Verified Client', ar: 'عميل موثّق على خمسات' },
    role: { en: 'Commercial Producer', ar: 'منتج إعلاني' },
    platform: 'Khamsat',
    rating: 5,
    image: '/assets/images/review1.png',
    quote: {
      en: 'First-class professional work! Fast delivery, rich resonant vocal tone, and execution beyond expectations. We will definitely collaborate on upcoming projects.',
      ar: 'عمل احترافي من الطراز الأول! سرعة في التسليم، خامة صوت رخيمة وممتازة، وتنفيذ فاق التوقعات. سنعمل معاً في كل المشاريع القادمة بإذن الله.',
    },
  },
  {
    id: 'rev-2',
    author: { en: 'Digital Agency Director', ar: 'مدير وكالة رقمية' },
    role: { en: 'Creative Director', ar: 'مدير إبداعي' },
    platform: 'Soundeals',
    rating: 5,
    image: '/assets/images/review2.png',
    quote: {
      en: 'Masterful vocal performance and 100% accurate articulation. He sent multiple takes in different tones so we could pick the ideal match. Highly recommended!',
      ar: 'أداء صوتي متمكن جداً ومخارج حروف واضحة وصحيحة 100%. أرسل لي نماذج متعددة بنبرات مختلفة لاختيار الأنسب. أنصح بشدة بالتعامل معه.',
    },
  },
  {
    id: 'rev-3',
    author: { en: 'Educational Media Studio', ar: 'استوديو محتوى تعليمي' },
    role: { en: 'Content Producer', ar: 'منتج محتوى' },
    platform: 'Khamsat',
    rating: 5,
    image: '/assets/images/review3.png',
    quote: {
      en: 'Classy communication and high flexibility with revisions. Recorded in a completely isolated booth with pure broadcast audio engineering and zero noise.',
      ar: 'تعامل راقٍ ومرونة عالية في التعديلات. التسجيل تم في استوديو معزول تماماً وبجودة هندسية نقية جداً بدون أي ضوضاء.',
    },
  },
  {
    id: 'rev-4',
    author: { en: 'Corporate Brand Manager', ar: 'مدير علامة تجارية' },
    role: { en: 'Brand Strategy Lead', ar: 'قائد استراتيجية العلامة' },
    platform: 'Soundeals',
    rating: 5,
    image: '/assets/images/review4.png',
    quote: {
      en: 'Exceptional speed and quality! Delivered in under 12 hours with full audio mastering ready for immediate broadcast.',
      ar: 'السرعة والجودة كانت استثنائية! تم استلام المشروع في أقل من 12 ساعة مع هندسة صوتية كاملة وجاهزة للبث مباشرة.',
    },
  },
  {
    id: 'rev-5',
    author: { en: 'Video Production Team', ar: 'فريق إنتاج مرئي' },
    role: { en: 'Documentary Editor', ar: 'مونتير أفلام وثائقية' },
    platform: 'Khamsat',
    rating: 5,
    image: '/assets/images/review5.png',
    quote: {
      en: 'A vibrant voice full of life—gave our documentary unprecedented prestige and beauty. Huge thanks to Mr. Ahmed.',
      ar: 'صوت رائع ينبض بالحياة، أعطى الفيديو الوثائقي هيبة وجمالاً غير مسبوقين. كل الشكر والتقدير للأستاذ أحمد.',
    },
  },
];

export const ABOUT_DATA = {
  avatarUrl: '/assets/images/pfp.png',
  location: {
    en: 'Cairo, Egypt · Global Remote Delivery',
    ar: 'القاهرة، مصر · تسليم عالمي عن بُعد',
  },
  bio: {
    en: 'Ahmed Gebreel is a professional voice-over artist blending deep resonance with immaculate diction. Backed by 4+ years of broadcast production across commercials, documentaries, audiobooks, and corporate IVR systems, delivering 150+ successful projects for prestigious Arab and international brands.',
    ar: 'أحمد جبريل، معلق صوتي محترف يجمع بين فخامة النبرة ودقة مخارج الحروف، بخبرة تفوق الـ 4 سنوات في التعليق الإعلاني، والأفلام الوثائقية، والردود الآلية للشركات. أنجزت أكثر من 150 مشروعاً ناجحاً لشركاء نجاح في مختلف أنحاء الوطن العربي ومؤسسات عالمية مرموقة.',
  },
  stats: [
    { value: '+150', label: { en: 'Completed Projects', ar: 'مشروع منجز' } },
    { value: '4.9/5', label: { en: 'Client Rating', ar: 'تقييم العملاء' } },
    { value: '24h', label: { en: 'Draft Turnaround', ar: 'سرعة التسليم' } },
  ],
  voiceStyles: [
    { en: 'Classical & White Arabic', ar: 'الفصحى الرصينة والبيضاء' },
    { en: 'Egyptian Commercial', ar: 'اللهجة المصرية الإعلانية' },
    { en: 'Cinematic Documentary', ar: 'السرد الوثائقي السينمائي' },
    { en: 'Corporate IVR & Systems', ar: 'الرد الآلي الهاتفي IVR' },
    { en: 'Audiobooks & Drama', ar: 'الكتب الصوتية والروايات' },
    { en: 'Free Custom Script Sample', ar: 'عينة مجانية لنصك قبل التعاقد' },
  ],
  gear: [
    {
      name: 'Neumann TLM 103 / RØDE NT1-A',
      category: { en: 'Microphones', ar: 'الميكروفونات' },
    },
    {
      name: 'Apollo Solo & Focusrite Scarlett',
      category: { en: 'Audio Interface', ar: 'كرت الصوت' },
    },
    {
      name: 'Universal Audio DSP & SSL 4000 E',
      category: { en: 'Preamps & DSP', ar: 'المعالجة الصوتية' },
    },
    {
      name: 'Vicoustic Pro Sound Booth',
      category: { en: 'Acoustic Isolation', ar: 'العزل الصوتي' },
    },
    {
      name: '24-bit / 96kHz WAV & Mastered MP3',
      category: { en: 'Broadcast Delivery', ar: 'جودة التسليم' },
    },
  ] as StudioGearItem[],
};

export const CONTACT_INFO = {
  whatsappNumber: '+20 102 075 7218',
  whatsappRaw: '+201020757218',
  whatsappLink: 'https://wa.me/+201020757218',
  emailAddress: 'ahmedgebreel8888@gmail.com',
  emailLink: 'mailto:ahmedgebreel8888@gmail.com',
  platforms: [
    {
      name: 'WhatsApp',
      url: 'https://wa.me/+201020757218',
      iconSrc: '/assets/images/whatsapp.png',
      highlight: true,
    },
    {
      name: 'Khamsat',
      url: 'https://khamsat.com/user/ahmad_gebreel',
      iconSrc: '/assets/images/Khamsat.png',
    },
    {
      name: 'Soundeals',
      url: 'https://soundeals.com/user/64cf9a5b248b5',
      iconSrc: '/assets/images/Soundeal.jpg',
    },
    {
      name: 'YouTube',
      url: 'https://youtube.com/@ahmedibrahimgebreel?si=3lJ9cm5ie6IJwCkt',
      iconSrc: '/assets/images/Youtube.png',
    },
    {
      name: 'Facebook',
      url: 'https://www.facebook.com/share/169TrrZrAS/',
      iconSrc: '/assets/images/Facebook.png',
    },
  ] as PlatformProfile[],
};

export const DRAWER_COPY: Record<
  StudioLang,
  {
    close: string;
    resetView: string;
    reelsSubtitle: string;
    watchVideo: string;
    play: string;
    pause: string;
    playingNow: string;
    projectsSubtitle: string;
    clientsTitle: string;
    servicesTitle: string;
    freeSampleNote: string;
    reviewsSubtitle: string;
    zoomScreenshot: string;
    aboutSubtitle: string;
    voiceProfileTitle: string;
    studioGearTitle: string;
    contactSubtitle: string;
    whatsappDirectLabel: string;
    emailDirectLabel: string;
    platformsTitle: string;
    formName: string;
    formPhone: string;
    formType: string;
    formDetails: string;
    formSubmitWhatsapp: string;
    projectTypes: string[];
  }
> = {
  en: {
    close: 'Close',
    resetView: 'Full Loft View',
    reelsSubtitle:
      'Watch real YouTube voiceover releases or trigger live 3D studio preview mode.',
    watchVideo: 'Watch Recording',
    play: 'Preview',
    pause: 'Pause',
    playingNow: 'ON AIR · Live',
    projectsSubtitle:
      'Trusted by leading regional brands across healthcare, industry, media & real estate.',
    clientsTitle: 'Notable Clients & Partners',
    servicesTitle: 'Voiceover Services & Rates',
    freeSampleNote:
      '✓ Free custom demo sample on a snippet of your script before hiring!',
    reviewsSubtitle:
      'Verified 5-star client screenshots from Khamsat (80+ orders) & Soundeals.',
    zoomScreenshot: 'View Verified Screenshot',
    aboutSubtitle:
      '4+ years of broadcast voiceover · Neumann & Universal Audio isolated booth.',
    voiceProfileTitle: 'Vocal Range & Deliverables',
    studioGearTitle: 'Studio Signal Chain',
    contactSubtitle:
      'Send your script snippet for a free custom sample or message directly on WhatsApp.',
    whatsappDirectLabel: 'Direct WhatsApp',
    emailDirectLabel: 'Studio Email',
    platformsTitle: 'Verified Freelance Profiles',
    formName: 'Your Name / Company',
    formPhone: 'Phone / WhatsApp (Optional)',
    formType: 'Project Category',
    formDetails: 'Script snippet, word count, or deadline...',
    formSubmitWhatsapp: 'Send Brief via WhatsApp (+20 102 075 7218)',
    projectTypes: [
      'Commercial Ad / Motion Graphics',
      'Documentary Narration',
      'Corporate IVR / Telephony',
      'Audiobook & Literary Drama',
      'Promo & Event Trailer',
    ],
  },
  ar: {
    close: 'إغلاق',
    resetView: 'عرض الاستوديو كاملاً',
    reelsSubtitle:
      'شاهد التسجيلات الحقيقية بالفيديو أو شغّل المعاينة التفاعلية داخل الاستوديو.',
    watchVideo: 'مشاهدة التسجيل',
    play: 'معاينة',
    pause: 'إيقاف',
    playingNow: 'على الهواء',
    projectsSubtitle:
      'بصمة صوتية معتمدة لدى مؤسسات رائدة في الرعاية الصحية والصناعة والعقارات والإعلام.',
    clientsTitle: 'أبرز العملاء وشركاء النجاح',
    servicesTitle: 'الخدمات الصوتية والأسعار',
    freeSampleNote:
      '✓ تجربة أداء مجانية لمقطع من نصك قبل التعاقد لضمان النبرة المثالية!',
    reviewsSubtitle:
      'شهادات ولقطات شاشة موثقة من خمسات (+80 خدمة بتقييم 5.0★) وسونديلز.',
    zoomScreenshot: 'تكبير لقطة التقييم الموثقة',
    aboutSubtitle:
      'خبرة +4 سنوات في البث الاحترافي · استوديو معزول بتجهيزات Neumann و Apollo.',
    voiceProfileTitle: 'أنماط الأداء الصوتي',
    studioGearTitle: 'تجهيزات الاستوديو الاحترافي',
    contactSubtitle:
      'أرسل مقطعاً من نصك للحصول على عينة مجانية أو تواصل مباشرة عبر واتساب.',
    whatsappDirectLabel: 'واتساب مباشر',
    emailDirectLabel: 'البريد الرسمي',
    platformsTitle: 'المنصات والحسابات الموثقة',
    formName: 'الاسم / الجهة',
    formPhone: 'رقم الهاتف أو واتساب (اختياري)',
    formType: 'نوع المشروع الصوتي',
    formDetails: 'مقطع من النص، عدد الكلمات، أو الموعد المتوقع...',
    formSubmitWhatsapp: 'إرسال التفاصيل عبر واتساب (+20 102 075 7218)',
    projectTypes: [
      'إعلان تجاري / موشن جرافيك',
      'تعليق وثائقي وسردي',
      'رد آلي للشركات (IVR)',
      'كتاب صوتي ودوبلاج',
      'برومو تشويقي وفعاليات',
    ],
  },
};
