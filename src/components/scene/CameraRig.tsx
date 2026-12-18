import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import { useStudioStore, type SectionId } from '../../store/useStudioStore';
import { useViewportProfile } from '../../hooks/useViewportProfile';
import * as THREE from 'three';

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

const OVERVIEW_PRESET_PORTRAIT: CameraPreset = {
  position: [10.2, 6.6, 10.4],
  target: [-0.1, 0.2, -0.05],
};

function getPreset(
  section: SectionId | null,
  lang: 'en' | 'ar',
  isPortrait: boolean
): CameraPreset {
  if (!section) return isPortrait ? OVERVIEW_PRESET_PORTRAIT : OVERVIEW_PRESET;

  const isRtl = lang === 'ar';

  switch (section) {
    // Zone 1: Glass-Walled Isolation Vocal Booth (unobstructed view through doorway onto gold mic)
    case 'reels':
      return isRtl
        ? { position: [4.55, 1.12, 1.55], target: [2.5, 0.32, -1.35] }
        : { position: [4.85, 1.12, 1.45], target: [3.28, 0.32, -1.35] };

    // Zone 2: Mixing & Mastering Control Desk (world ~[0.04, 0.05, -1.62])
    case 'projects':
      return isRtl
        ? { position: [1.15, 1.05, 1.45], target: [-0.35, 0.06, -1.62] }
        : { position: [1.55, 1.05, 1.45], target: [0.35, 0.06, -1.62] };

    // Zone 3: Client Listening Lounge & Gold Vinyl Reviews Wall (world ~[-1.79, 0.64, 1.58])
    case 'reviews':
      return isRtl
        ? { position: [1.95, 1.25, 2.35], target: [-1.45, 0.55, 2.05] }
        : { position: [2.1, 1.25, 2.85], target: [-1.15, 0.55, 1.45] };

    // Zone 4: ON AIR Broadcast Header & Walnut Acoustic Engineering
    case 'about':
      return isRtl
        ? { position: [2.5, 2.05, 2.65], target: [1.1, 1.18, -1.45] }
        : { position: [2.85, 2.05, 2.65], target: [1.95, 1.18, -1.45] };

    // Zone 5: Outdoor Rooftop Terrace, Bistro String Lights & Distant City Skyline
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
  const { isPortrait } = useViewportProfile();
  const activeTweensRef = useRef<gsap.core.Tween[]>([]);
  const wheelCooldownRef = useRef(0);

  // Dynamically adapt FOV between portrait phone screens and landscape desktops
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = isPortrait ? 48 : 36;
      camera.updateProjectionMatrix();
    }
  }, [camera, isPortrait]);

  const cancelTweens = () => {
    activeTweensRef.current.forEach((tw) => tw.kill());
    activeTweensRef.current = [];
  };

  // Smooth GSAP camera glide whenever activeSection changes (via scroll, click, rail, or navbar)
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const preset = getPreset(activeSection, lang, isPortrait);
    cancelTweens();

    const posTween = gsap.to(camera.position, {
      x: preset.position[0],
      y: preset.position[1],
      z: preset.position[2],
      duration: 1.2,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    });

    const targetTween = gsap.to(controls.target, {
      x: preset.target[0],
      y: preset.target[1],
      z: preset.target[2],
      duration: 1.2,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    });

    activeTweensRef.current = [posTween, targetTween];

    return () => {
      cancelTweens();
    };
  }, [activeSection, lang, isPortrait, camera]);

  // Scroll-driven Zone-to-Zone Studio Tour on the 3D Canvas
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
      enableZoom={false}
      enableDamping
      dampingFactor={0.06}
      target={OVERVIEW_PRESET.target}
      minDistance={2.2}
      maxDistance={16}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={Math.PI / 2.12}
      minAzimuthAngle={-Math.PI / 7}
      maxAzimuthAngle={Math.PI / 1.8}
      onStart={cancelTweens}
    />
  );
}
