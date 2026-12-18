import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { useViewportProfile } from '../../hooks/useViewportProfile';
import { useStudioStore, type SectionId } from '../../store/useStudioStore';

export const TOUR_STOPS: Array<SectionId | null> = [
  null,
  'reels',
  'projects',
  'reviews',
  'about',
  'contact',
];

interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

const OVERVIEW_PRESET: CameraPreset = {
  position: [8.8, 5.7, 8.9],
  target: [-0.1, 0.25, -0.05],
};

// Pulled back & target lowered slightly so the full 4-zone loft sits cleanly
// in the open upper-middle viewport on narrow portrait phones!
const OVERVIEW_PRESET_PORTRAIT: CameraPreset = {
  position: [13.2, 9.4, 13.6],
  target: [-0.15, -0.75, -0.1],
};

function getPreset(
  section: SectionId | null,
  lang: 'en' | 'ar',
  isPortrait: boolean
): CameraPreset {
  if (!section) return isPortrait ? OVERVIEW_PRESET_PORTRAIT : OVERVIEW_PRESET;

  // On portrait phones, the drawer is a bottom half-sheet, so center X and lower target.y
  // to frame the focused 3D zone clearly in the open TOP half of the phone screen!
  if (isPortrait) {
    switch (section) {
      case 'reels':
        return { position: [5.4, 1.85, 2.55], target: [2.95, -0.35, -1.35] };
      case 'projects':
        return { position: [1.9, 1.9, 2.75], target: [0.05, -0.55, -1.55] };
      case 'reviews':
        return { position: [2.85, 1.9, 2.7], target: [-1.55, 0.05, 1.55] };
      case 'about':
        return { position: [3.6, 2.75, 3.65], target: [1.75, 0.55, -1.35] };
      case 'contact':
        return { position: [-2.1, 3.1, 6.2], target: [-3.35, -0.25, -0.3] };
    }
  }

  const isRtl = lang === 'ar';

  switch (section) {
    case 'reels':
      return isRtl
        ? { position: [4.55, 1.12, 1.55], target: [2.5, 0.32, -1.35] }
        : { position: [4.85, 1.12, 1.45], target: [3.28, 0.32, -1.35] };

    case 'projects':
      return isRtl
        ? { position: [1.15, 1.05, 1.45], target: [-0.35, 0.06, -1.62] }
        : { position: [1.55, 1.05, 1.45], target: [0.35, 0.06, -1.62] };

    case 'reviews':
      return isRtl
        ? { position: [1.95, 1.25, 2.35], target: [-1.45, 0.55, 2.05] }
        : { position: [2.1, 1.25, 2.85], target: [-1.15, 0.55, 1.45] };

    case 'about':
      return isRtl
        ? { position: [2.5, 2.05, 2.65], target: [1.1, 1.18, -1.45] }
        : { position: [2.85, 2.05, 2.65], target: [1.95, 1.18, -1.45] };

    case 'contact':
      return isRtl
        ? { position: [-2.35, 2.3, 4.6], target: [-3.85, 0.65, -0.35] }
        : { position: [-2.05, 2.3, 4.65], target: [-3.15, 0.65, -0.45] };
  }
}

export function CameraRig() {
  const { camera, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const activeSection = useStudioStore((s) => s.activeSection);
  const setActiveSection = useStudioStore((s) => s.setActiveSection);
  const lang = useStudioStore((s) => s.lang);
  const { isPortrait, isMobile } = useViewportProfile();
  const activeTweensRef = useRef<gsap.core.Tween[]>([]);
  const wheelCooldownRef = useRef(0);

  // Dynamically adapt FOV between portrait phones and landscape desktops
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = isPortrait ? 52 : 36;
      camera.updateProjectionMatrix();
    }
  }, [camera, isPortrait]);

  const cancelTweens = () => {
    activeTweensRef.current.forEach((tw) => tw.kill());
    activeTweensRef.current = [];
  };

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const preset = getPreset(activeSection, lang, isPortrait);
    cancelTweens();

    const posTween = gsap.to(camera.position, {
      x: preset.position[0],
      y: preset.position[1],
      z: preset.position[2],
      duration: 1.15,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    });

    const targetTween = gsap.to(controls.target, {
      x: preset.target[0],
      y: preset.target[1],
      z: preset.target[2],
      duration: 1.15,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    });

    activeTweensRef.current = [posTween, targetTween];

    return () => {
      cancelTweens();
    };
  }, [activeSection, lang, isPortrait, camera]);

  // Desktop scroll-driven tour
  useEffect(() => {
    const dom = gl.domElement;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaY) < 22) return;

      const now = performance.now();
      if (now - wheelCooldownRef.current < 720) return;
      wheelCooldownRef.current = now;

      const current = useStudioStore.getState().activeSection;
      const idx = TOUR_STOPS.indexOf(current);
      const dir = e.deltaY > 0 ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(TOUR_STOPS.length - 1, idx + dir));

      if (nextIdx !== idx) {
        setActiveSection(TOUR_STOPS[nextIdx]);
      }
    };

    dom.addEventListener('wheel', onWheel, { passive: true });
    return () => dom.removeEventListener('wheel', onWheel);
  }, [gl, setActiveSection]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableZoom={isMobile}
      enableDamping
      dampingFactor={0.06}
      target={
        isPortrait ? OVERVIEW_PRESET_PORTRAIT.target : OVERVIEW_PRESET.target
      }
      minDistance={3.0}
      maxDistance={22}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={Math.PI / 2.12}
      minAzimuthAngle={-Math.PI / 7}
      maxAzimuthAngle={Math.PI / 1.8}
      onStart={cancelTweens}
    />
  );
}
