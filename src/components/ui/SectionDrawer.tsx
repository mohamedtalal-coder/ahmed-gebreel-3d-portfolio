import { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Headphones,
  Mail,
  MapPin,
  Maximize2,
  Pause,
  Phone,
  Play,
  Radio,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { UI_COPY } from '../../data/i18n';
import {
  ABOUT_DATA,
  CLIENT_REVIEWS,
  CONTACT_INFO,
  DRAWER_COPY,
  NOTABLE_CLIENTS,
  PLATFORM_RATINGS,
  VOICE_REELS,
  VOICE_SERVICES,
  type VoiceReel,
} from '../../data/portfolioData';
import { useStudioStore } from '../../store/useStudioStore';
import { studioAudio } from '../../utils/studioAudio';

export function SectionDrawer() {
  const {
    theme,
    lang,
    activeSection,
    activeTrackId,
    isPlayingAudio,
    reviewImageModal,
    setActiveSection,
    setAudioState,
    setReviewImageModal,
  } = useStudioStore();

  const [audioProgress, setAudioProgress] = useState(0);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formType, setFormType] = useState('');
  const [formDetails, setFormDetails] = useState('');

  useEffect(() => {
    return studioAudio.subscribe(
      (pct) => setAudioProgress(pct),
      () => {
        const currentId = useStudioStore.getState().activeTrackId;
        setAudioState(currentId, false);
      }
    );
  }, [setAudioState]);

  // Close drawer with Escape key (only when review screenshot modal is closed)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeSection && !reviewImageModal) {
        setActiveSection(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSection, reviewImageModal, setActiveSection]);

  if (!activeSection) return null;

  const isDay = theme === 'day';
  const navTitle = UI_COPY[lang].nav[activeSection];
  const copy = DRAWER_COPY[lang];

  const handleToggleReel = (reel: VoiceReel) => {
    if (activeTrackId === reel.id && isPlayingAudio) {
      studioAudio.pause();
      setAudioState(reel.id, false);
    } else {
      studioAudio.play(reel);
      setAudioState(reel.id, true);
    }
  };

  const handleTrackSeek = (
    e: React.MouseEvent<HTMLDivElement>,
    reel: VoiceReel
  ) => {
    if (activeTrackId !== reel.id) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rawPct = (e.clientX - rect.left) / rect.width;
    const pct = lang === 'ar' ? 1 - rawPct : rawPct;
    studioAudio.seek(pct);
  };

  const handleWhatsappSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenType = formType || copy.projectTypes[0];
    const msg =
      lang === 'ar'
        ? `مرحباً أستاذ أحمد، أنا ${formName}.\nنوع العمل الصوتي: ${chosenType}\nرقم التواصل: ${formPhone || '—'}\nتفاصيل النص / المشروع: ${formDetails}`
        : `Hello Ahmed, I'm ${formName}.\nProject Type: ${chosenType}\nContact: ${formPhone || '—'}\nBrief / Script Details: ${formDetails}`;

    window.open(
      `https://wa.me/${CONTACT_INFO.whatsappRaw}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const cardSurface = isDay
    ? 'border-slate-200/80 bg-white/85 text-slate-800'
    : 'border-white/10 bg-white/5 text-slate-100';

  const mutedText = isDay ? 'text-slate-500' : 'text-slate-400';

  return (
    <aside
      aria-label={navTitle}
      className={`fixed inset-x-2.5 top-auto z-20 flex flex-col overflow-hidden rounded-3xl border shadow-2xl backdrop-blur-xl transition-all duration-300 md:inset-x-auto md:bottom-20 md:end-6 md:top-24 md:h-auto md:max-h-none md:w-full md:max-w-md ${
        activeTrackId
          ? 'bottom-20 h-[40vh] max-h-[380px]'
          : 'bottom-2.5 h-[46vh] max-h-[430px]'
      } ${
        isDay
          ? 'border-white/80 bg-white/90 text-slate-900 shadow-slate-900/10'
          : 'border-white/15 bg-slate-950/88 text-slate-100 shadow-black/60'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between gap-3 border-b px-5 py-4 ${
          isDay ? 'border-slate-200/70' : 'border-white/10'
        }`}
      >
        <div>
          <h2 className="text-lg font-extrabold tracking-tight">{navTitle}</h2>
          <p className={`mt-0.5 text-xs ${mutedText}`}>
            {activeSection === 'reels' && copy.reelsSubtitle}
            {activeSection === 'projects' && copy.projectsSubtitle}
            {activeSection === 'reviews' && copy.reviewsSubtitle}
            {activeSection === 'about' && copy.aboutSubtitle}
            {activeSection === 'contact' && copy.contactSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveSection(null)}
          title={copy.close}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
            isDay
              ? 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-5">
        {/* 1. VOICE REELS (Real Studio MP3 Recordings with Native Play/Pause & Seek) */}
        {activeSection === 'reels' &&
          VOICE_REELS.map((reel) => {
            const isSelected = activeTrackId === reel.id;
            const playingThis = isSelected && isPlayingAudio;
            return (
              <div
                key={reel.id}
                className={`rounded-2xl border p-3.5 transition-all ${
                  playingThis
                    ? isDay
                      ? 'border-amber-400 bg-amber-50/90 shadow-sm'
                      : 'border-amber-400/50 bg-amber-500/10 shadow-sm'
                    : cardSurface
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleReel(reel)}
                    aria-label={playingThis ? copy.pause : copy.play}
                    className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform active:scale-95 ${
                      playingThis
                        ? 'bg-red-500 text-white shadow-md shadow-red-500/30'
                        : 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/25 hover:bg-amber-400'
                    }`}
                  >
                    {playingThis ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="h-4 w-4 fill-current" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            isDay
                              ? 'bg-amber-500/15 text-amber-700'
                              : 'bg-amber-400/15 text-amber-300'
                          }`}
                        >
                          {reel.category[lang]}
                        </span>
                        <span className={`text-[10px] font-medium ${mutedText}`}>
                          {reel.languageTag[lang]}
                        </span>
                      </div>
                      <span
                        dir="ltr"
                        className={`shrink-0 font-mono text-[11px] ${mutedText}`}
                      >
                        {reel.durationLabel}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-sm font-bold leading-snug">
                      {reel.title[lang]}
                    </h3>
                    <p className={`mt-0.5 text-xs leading-relaxed ${mutedText}`}>
                      {reel.description[lang]}
                    </p>

                    {/* Live scrubbable progress bar for the active audio track */}
                    {isSelected && (
                      <div className="mt-2.5 space-y-1">
                        <div
                          onClick={(e) => handleTrackSeek(e, reel)}
                          className="cursor-pointer py-1"
                        >
                          <div
                            className={`h-1.5 w-full overflow-hidden rounded-full ${
                              isDay ? 'bg-slate-200' : 'bg-white/15'
                            }`}
                          >
                            <div
                              className={`h-full rounded-full transition-all duration-100 ${
                                playingThis ? 'bg-red-500' : 'bg-amber-500'
                              }`}
                              style={{
                                width: `${Math.round(audioProgress * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                        {playingThis && (
                          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-red-500">
                            <Radio className="h-3 w-3 animate-pulse" />
                            <span>{copy.playingNow}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

        {/* 2. NOTABLE CLIENTS & VOICEOVER SERVICES */}
        {activeSection === 'projects' && (
          <>
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-amber-500">
                <Building2 className="h-3.5 w-3.5" />
                <span>{copy.clientsTitle}</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {NOTABLE_CLIENTS.map((client) => (
                  <div
                    key={client.id}
                    className={`rounded-2xl border p-3 ${cardSurface}`}
                  >
                    <div className="text-xs font-bold leading-snug">
                      {client.name[lang]}
                    </div>
                    <div className={`mt-1 text-[10px] font-medium ${mutedText}`}>
                      {client.field[lang]} · {client.note[lang]}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-amber-500">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{copy.servicesTitle}</span>
              </div>
              <div className="space-y-2.5">
                {VOICE_SERVICES.map((srv) => (
                  <article
                    key={srv.id}
                    className={`rounded-2xl border p-3.5 ${cardSurface}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-bold sm:text-sm">
                        {srv.title[lang]}
                      </h3>
                      <span
                        className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
                          isDay
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-amber-400/15 text-amber-300'
                        }`}
                      >
                        {srv.startingRate[lang]}
                      </span>
                    </div>
                    <p className={`mt-1.5 text-xs leading-relaxed ${mutedText}`}>
                      {srv.desc[lang]}
                    </p>
                    <div className={`mt-2 inline-flex items-center gap-1 text-[10px] font-semibold ${mutedText}`}>
                      <Clock className="h-3 w-3 shrink-0 text-amber-500" />
                      <span>{srv.turnaround[lang]}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div
              className={`flex items-start gap-2 rounded-2xl border p-3 text-xs font-semibold ${
                isDay
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200'
              }`}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>{copy.freeSampleNote}</span>
            </div>
          </>
        )}

        {/* 3. VERIFIED KHAMSAT & SOUNDEALS CLIENT REVIEWS + REAL SCREENSHOTS */}
        {activeSection === 'reviews' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              {PLATFORM_RATINGS.map((pr) => (
                <a
                  key={pr.platform}
                  href={pr.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2.5 rounded-2xl border p-3 transition-colors hover:border-amber-400 ${cardSurface}`}
                >
                  <img
                    src={pr.icon}
                    alt={pr.platform}
                    className="h-7 w-7 shrink-0 rounded-lg object-contain"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-xs font-extrabold">
                      <span>{pr.platform}</span>
                      <span className="text-amber-500">{pr.score}</span>
                    </div>
                    <div className={`truncate text-[10px] ${mutedText}`}>
                      {pr.count[lang]}
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {CLIENT_REVIEWS.map((review) => (
              <blockquote
                key={review.id}
                className={`rounded-2xl border p-4 ${cardSurface}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-500">
                    <ShieldCheck className="h-3 w-3" />
                    {review.platform}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed">
                  “{review.quote[lang]}”
                </p>

                {/* Verified Review Screenshot Thumbnail (Click to Zoom) */}
                <button
                  type="button"
                  onClick={() => setReviewImageModal(review.image)}
                  className="group relative mt-3 block h-24 w-full overflow-hidden rounded-xl border border-slate-500/20 bg-slate-900/50"
                >
                  <img
                    src={review.image}
                    alt={review.author[lang]}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center gap-1.5 bg-slate-950/60 text-[11px] font-bold text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5 text-amber-400" />
                    <span>{copy.zoomScreenshot}</span>
                  </span>
                </button>

                <footer className="mt-2.5 flex items-center justify-between text-[11px]">
                  <span className="font-bold">{review.author[lang]}</span>
                  <span className={mutedText}>{review.role[lang]}</span>
                </footer>
              </blockquote>
            ))}
          </>
        )}

        {/* 4. ABOUT AHMED GEBREEL (REAL PORTRAIT + BIO + NEUMANN/APOLLO GEAR) */}
        {activeSection === 'about' && (
          <>
            <div className={`flex items-center gap-3.5 rounded-2xl border p-3.5 ${cardSurface}`}>
              <img
                src={ABOUT_DATA.avatarUrl}
                alt={UI_COPY[lang].brand}
                className="h-16 w-16 shrink-0 rounded-2xl border border-amber-400/40 object-cover shadow-md"
              />
              <div>
                <h3 className="text-sm font-extrabold">
                  {UI_COPY[lang].brand}
                </h3>
                <p className="text-xs font-semibold text-amber-500">
                  {UI_COPY[lang].role}
                </p>
                <p className={`mt-1 inline-flex items-center gap-1 text-[11px] ${mutedText}`}>
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span>{ABOUT_DATA.location[lang]}</span>
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed">{ABOUT_DATA.bio[lang]}</p>

            <div className="grid grid-cols-3 gap-2">
              {ABOUT_DATA.stats.map((st, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl border p-3 text-center ${cardSurface}`}
                >
                  <div className="text-base font-extrabold text-amber-500">
                    {st.value}
                  </div>
                  <div className={`mt-0.5 text-[10px] font-medium ${mutedText}`}>
                    {st.label[lang]}
                  </div>
                </div>
              ))}
            </div>

            <div className={`rounded-2xl border p-4 ${cardSurface}`}>
              <div className="mb-2.5 flex items-center gap-2 text-xs font-bold">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>{copy.voiceProfileTitle}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ABOUT_DATA.voiceStyles.map((style, i) => (
                  <span
                    key={i}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                      isDay
                        ? 'bg-slate-900/5 text-slate-700'
                        : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {style[lang]}
                  </span>
                ))}
              </div>
            </div>

            <div className={`rounded-2xl border p-4 ${cardSurface}`}>
              <div className="mb-2.5 flex items-center gap-2 text-xs font-bold">
                <Headphones className="h-3.5 w-3.5 text-amber-500" />
                <span>{copy.studioGearTitle}</span>
              </div>
              <ul className="space-y-2">
                {ABOUT_DATA.gear.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-semibold">{item.name}</span>
                    <span className={`shrink-0 text-[10px] ${mutedText}`}>
                      {item.category[lang]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {/* 5. CONTACT & DIRECT WHATSAPP BOOKING (+20 102 075 7218) */}
        {activeSection === 'contact' && (
          <>
            {/* Direct WhatsApp & Email Cards */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <a
                href={CONTACT_INFO.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-3 transition-colors hover:bg-emerald-500/25"
              >
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-emerald-500" />
                  <div>
                    <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                      {copy.whatsappDirectLabel}
                    </div>
                    <div
                      dir="ltr"
                      className="font-mono text-xs font-extrabold"
                    >
                      {CONTACT_INFO.whatsappNumber}
                    </div>
                  </div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-emerald-500" />
              </a>

              <a
                href={CONTACT_INFO.emailLink}
                className={`flex items-center justify-between rounded-2xl border p-3 transition-colors hover:border-amber-400 ${cardSurface}`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-amber-500" />
                  <div className="min-w-0">
                    <div className={`text-[10px] font-bold ${mutedText}`}>
                      {copy.emailDirectLabel}
                    </div>
                    <div className="truncate font-mono text-[11px] font-bold">
                      {CONTACT_INFO.emailAddress}
                    </div>
                  </div>
                </div>
              </a>
            </div>

            {/* Instant WhatsApp Script Brief Form */}
            <form onSubmit={handleWhatsappSubmit} className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className={`mb-1 block text-[11px] font-semibold ${mutedText}`}>
                    {copy.formName}
                  </label>
                  <input
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className={`w-full rounded-xl border px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-emerald-500/50 ${cardSurface}`}
                  />
                </div>

                <div>
                  <label className={`mb-1 block text-[11px] font-semibold ${mutedText}`}>
                    {copy.formPhone}
                  </label>
                  <input
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className={`w-full rounded-xl border px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-emerald-500/50 ${cardSurface}`}
                  />
                </div>
              </div>

              <div>
                <label className={`mb-1 block text-[11px] font-semibold ${mutedText}`}>
                  {copy.formType}
                </label>
                <select
                  value={formType || copy.projectTypes[0]}
                  onChange={(e) => setFormType(e.target.value)}
                  className={`w-full rounded-xl border px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                    isDay
                      ? 'border-slate-200 bg-white text-slate-900'
                      : 'border-white/10 bg-slate-900 text-slate-100'
                  }`}
                >
                  {copy.projectTypes.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`mb-1 block text-[11px] font-semibold ${mutedText}`}>
                  {copy.formDetails}
                </label>
                <textarea
                  required
                  rows={2}
                  value={formDetails}
                  onChange={(e) => setFormDetails(e.target.value)}
                  className={`w-full resize-none rounded-xl border px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-emerald-500/50 ${cardSurface}`}
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-emerald-600/25 transition-colors hover:bg-emerald-500"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{copy.formSubmitWhatsapp}</span>
              </button>
            </form>

            {/* Verified Freelance Platforms (Khamsat, Soundeals, YouTube, Facebook) */}
            <div className="pt-1">
              <div className={`mb-2 text-[11px] font-bold ${mutedText}`}>
                {copy.platformsTitle}
              </div>
              <div className="flex flex-wrap gap-2">
                {CONTACT_INFO.platforms.map((pl) => (
                  <a
                    key={pl.name}
                    href={pl.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors hover:border-amber-400 ${cardSurface}`}
                  >
                    <img
                      src={pl.iconSrc}
                      alt={pl.name}
                      className="h-4 w-4 rounded-sm object-contain"
                    />
                    <span>{pl.name}</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Drawer Footer */}
      <div
        className={`flex items-center justify-between border-t px-5 py-3 ${
          isDay ? 'border-slate-200/70' : 'border-white/10'
        }`}
      >
        <button
          type="button"
          onClick={() => setActiveSection(null)}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
            isDay
              ? 'text-slate-600 hover:text-slate-950'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{copy.resetView}</span>
        </button>

        {isPlayingAudio && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-red-500">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span>ON AIR</span>
          </span>
        )}
      </div>
    </aside>
  );
}
