import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useStudioStore } from '../../store/useStudioStore';

function useOnAirTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;

    // Deep broadcast red backdrop
    ctx.fillStyle = '#3b0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle glowing border inset
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

    // Bold ON AIR lettering
    ctx.fillStyle = '#fff1f2';
    ctx.font = '800 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ON AIR', canvas.width / 2, canvas.height / 2 + 4);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}

export function OnAirSign({
  position = [0.01, 2.63, -2.11],
}: {
  position?: [number, number, number];
}) {
  const { theme, lang, isPlayingAudio, setActiveSection } = useStudioStore();
  const [hovered, setHovered] = useState(false);

  const faceMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const glowLightRef = useRef<THREE.PointLight>(null);

  const texture = useOnAirTexture();

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    const speed = Math.min(delta * 4, 1);
    const isLit = theme === 'night' || isPlayingAudio;

    const pulse = isPlayingAudio ? Math.sin(elapsed * 4.5) * 0.28 : 0;
    const targetEmissive = isLit ? 1.55 + pulse : hovered ? 0.85 : 0.25;
    const targetLight = isLit ? 1.35 + pulse * 0.6 : 0;

    if (faceMatRef.current) {
      faceMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        faceMatRef.current.emissiveIntensity,
        targetEmissive,
        speed
      );
    }

    if (glowLightRef.current) {
      glowLightRef.current.intensity = THREE.MathUtils.lerp(
        glowLightRef.current.intensity,
        targetLight,
        speed
      );
    }
  });

  const label =
    lang === 'ar' ? '🎧 نبذة عن أحمد والمعدات' : '🎧 About Ahmed & Studio Gear';

  return (
    <group
      name="on-air-sign"
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        setActiveSection('about');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Beveled Anodized Aluminum Broadcast Lightbox Housing */}
      <RoundedBox
        args={[0.94, 0.31, 0.1]}
        radius={0.018}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={hovered ? '#334155' : '#0f172a'}
          roughness={0.26}
          metalness={0.78}
        />
      </RoundedBox>

      {/* Illuminated ON AIR faceplate */}
      <mesh position={[0, 0, 0.053]}>
        <planeGeometry args={[0.84, 0.23]} />
        <meshStandardMaterial
          ref={faceMatRef}
          map={texture}
          emissiveMap={texture}
          emissive="#ef4444"
          emissiveIntensity={0.25}
          roughness={0.25}
        />
      </mesh>

      {/* Subtle broadcast crimson halo onto the back wall when active */}
      <pointLight
        ref={glowLightRef}
        position={[0, 0, 0.25]}
        color="#f43f5e"
        intensity={0}
        distance={2.6}
        decay={2}
      />

      {hovered && (
        <Html position={[0, 0.28, 0.08]} center distanceFactor={8}>
          <div className="pointer-events-none whitespace-nowrap rounded-full bg-slate-900/90 px-3 py-1 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}
