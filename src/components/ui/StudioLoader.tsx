import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { Mic } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

export function StudioLoader() {
  const { active, progress } = useProgress();
  const { lang, theme } = useStudioStore();
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!active && progress >= 100) {
      const fadeTimer = window.setTimeout(() => setFading(true), 220);
      const hideTimer = window.setTimeout(() => setVisible(false), 720);
      return () => {
        window.clearTimeout(fadeTimer);
        window.clearTimeout(hideTimer);
      };
    }

    // Safety fallback so cached/fast loads never stall the overlay
    const safetyTimer = window.setTimeout(() => {
      if (!active) {
        setFading(true);
        window.setTimeout(() => setVisible(false), 450);
      }
    }, 900);

    return () => window.clearTimeout(safetyTimer);
  }, [active, progress]);

  if (!visible) return null;

  const isDay = theme === 'day';
  const pct = Math.min(100, Math.round(progress || 100));

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      } ${isDay ? 'bg-sky-50 text-slate-900' : 'bg-slate-950 text-slate-100'}`}
    >
      <div className="flex flex-col items-center gap-4 px-6 text-center">
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg ${
            isDay
              ? 'bg-amber-500 text-white shadow-amber-500/25'
              : 'bg-amber-400 text-slate-950 shadow-amber-400/20'
          }`}
        >
          <Mic className="h-7 w-7 animate-pulse" />
        </div>

        <div>
          <h1 className="text-lg font-extrabold tracking-tight">
            {lang === 'ar' ? 'استوديو أحمد جبريل' : "Ahmed Gibreel's Studio"}
          </h1>
          <p
            className={`mt-1 text-xs font-medium ${
              isDay ? 'text-slate-500' : 'text-slate-400'
            }`}
          >
            {lang === 'ar'
              ? 'جاري تجهيز الاستوديو الصوتي ثلاثي الأبعاد...'
              : 'Preparing 3D Voice-Over Studio...'}
          </p>
        </div>

        <div
          className={`h-1.5 w-52 overflow-hidden rounded-full ${
            isDay ? 'bg-slate-200' : 'bg-white/10'
          }`}
        >
          <div
            className="h-full rounded-full bg-amber-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
