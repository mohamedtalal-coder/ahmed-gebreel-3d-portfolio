import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { SoftShadows } from '@react-three/drei';
import * as THREE from 'three';
import { useViewportProfile } from '../../hooks/useViewportProfile';
import { CameraRig } from './CameraRig';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { StudioScene } from './StudioScene';

function isBraveBrowser(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    'brave' in navigator &&
    Boolean((navigator as unknown as { brave?: { isBrave?: unknown } }).brave)
  );
}

export function StudioCanvas() {
  const { isMobile, isPortrait } = useViewportProfile();
  const [contextLost, setContextLost] = useState(false);
  const [isBrave] = useState(() => isBraveBrowser());

  // Pre-check WebGL availability (e.g. Brave Shields set to Strict Fingerprinting)
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2', {
          failIfMajorPerformanceCaveat: false,
        }) ||
        testCanvas.getContext('webgl', {
          failIfMajorPerformanceCaveat: false,
        });
      if (!gl) {
        setWebglUnavailable(true);
      }
    } catch {
      setWebglUnavailable(true);
    }
  }, []);

  if (webglUnavailable || contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-center text-slate-200">
        <div className="max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
          <h2 className="text-lg font-extrabold text-amber-400">
            Ahmed Gebreel — 3D Voice-Over Studio
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            WebGL 3D rendering is currently blocked or unavailable in this
            browser. If you&apos;re using <strong>Brave</strong>, set Brave
            Shields &rarr; Fingerprinting to <strong>Standard</strong> (or
            enable Hardware Acceleration) and refresh. All voice reels, reviews,
            and WhatsApp booking above remain fully usable!
          </p>
        </div>
      </div>
    );
  }

  // Skip heavy PCSS SoftShadows on mobile AND Brave (Brave's WebGL extension/precision
  // farbling can break PCSS shadow shader patching—native PCF shadows stay crisp and safe!)
  const enablePcssSoftShadows = !isMobile && !isBrave;

  return (
    <div className="h-full w-full">
      <CanvasErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{
            position: isPortrait ? [13.2, 9.4, 13.6] : [8.8, 5.7, 8.9],
            fov: isPortrait ? 52 : 36,
            near: 0.1,
            far: 200,
          }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            failIfMajorPerformanceCaveat: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', handleLost, false);
            canvas.addEventListener(
              'webglcontextrestored',
              handleRestored,
              false
            );
          }}
        >
          {enablePcssSoftShadows && (
            <SoftShadows size={18} samples={14} focus={0.35} />
          )}
          <StudioScene />
          <CameraRig />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
