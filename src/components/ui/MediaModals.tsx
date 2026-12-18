import { useEffect } from 'react';
import { ExternalLink, Radio, X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

export function MediaModals() {
  const {
    youtubeModal,
    reviewImageModal,
    closeYoutubeModal,
    setReviewImageModal,
  } = useStudioStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (youtubeModal) closeYoutubeModal();
        if (reviewImageModal) setReviewImageModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [youtubeModal, reviewImageModal, closeYoutubeModal, setReviewImageModal]);

  return (
    <>
      {/* Real YouTube Voiceover Recording Lightbox */}
      {youtubeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
          onClick={closeYoutubeModal}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15 bg-slate-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 text-white">
              <div className="flex min-w-0 items-center gap-2">
                <Radio className="h-4 w-4 shrink-0 animate-pulse text-red-500" />
                <span className="truncate text-xs font-bold sm:text-sm">
                  {youtubeModal.title}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={`https://youtu.be/${youtubeModal.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-amber-300 transition-colors hover:bg-white/20"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={closeYoutubeModal}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-slate-200 transition-colors hover:bg-white/20 hover:text-white"
                  aria-label="Close video"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="aspect-video w-full bg-black">
              <iframe
                className="h-full w-full border-0"
                src={`https://www.youtube-nocookie.com/embed/${youtubeModal.youtubeId}?autoplay=1&rel=0`}
                title={youtubeModal.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* Verified Khamsat / Soundeals Review Screenshot Zoom Lightbox */}
      {reviewImageModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-4 backdrop-blur-md"
          onClick={() => setReviewImageModal(null)}
        >
          <div
            className="relative max-h-[88vh] w-full max-w-2xl overflow-hidden rounded-3xl border border-amber-400/30 bg-slate-900 p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setReviewImageModal(null)}
              className="absolute end-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-black/60 text-white transition-colors hover:bg-black/80"
              aria-label="Close screenshot"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={reviewImageModal}
              alt="Verified Client Review Screenshot"
              className="mx-auto max-h-[78vh] w-auto rounded-2xl object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
