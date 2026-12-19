import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

export function MediaModals() {
  const { reviewImageModal, setReviewImageModal } = useStudioStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && reviewImageModal) {
        setReviewImageModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reviewImageModal, setReviewImageModal]);

  if (!reviewImageModal) return null;

  return (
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
  );
}
