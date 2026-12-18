import { Canvas } from '@react-three/fiber';
import { SoftShadows } from '@react-three/drei';
import * as THREE from 'three';
import { useViewportProfile } from '../../hooks/useViewportProfile';
import { CameraRig } from './CameraRig';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { StudioScene } from './StudioScene';

export function StudioCanvas() {
  const { isMobile, isPortrait } = useViewportProfile();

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
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          {!isMobile && <SoftShadows size={18} samples={14} focus={0.35} />}
          <StudioScene />
          <CameraRig />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
