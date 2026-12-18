import type { ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { useStudioStore } from '../../store/useStudioStore';

interface StudioTooltipProps {
  position: [number, number, number];
  icon: ReactNode;
  label: string;
  accent?: 'amber' | 'slate';
}

/**
 * Screen-space 3D hover tooltip:
 * - Never uses `distanceFactor`, so it stays a crisp consistent size even on close-ups
 * - Automatically hides while a section drawer is open so it never overlaps UI panels
 * - Uses lucide-react SVG icons instead of emojis
 */
export function StudioTooltip({
  position,
  icon,
  label,
  accent = 'slate',
}: StudioTooltipProps) {
  const activeSection = useStudioStore((s) => s.activeSection);

  // Keep close-up drawer views spotless without floating 3D banners on top
  if (activeSection !== null) return null;

  return (
    <Html position={position} center zIndexRange={[10, 0]}>
      <div
        className={`pointer-events-none inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-semibold shadow-lg backdrop-blur-md ${
          accent === 'amber'
            ? 'border-amber-300/60 bg-amber-500 text-slate-950 shadow-amber-500/25'
            : 'border-white/15 bg-slate-950/90 text-white shadow-black/40'
        }`}
      >
        <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
          {icon}
        </span>
        <span>{label}</span>
      </div>
    </Html>
  );
}
