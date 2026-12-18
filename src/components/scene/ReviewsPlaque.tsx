import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useStudioStore } from '../../store/useStudioStore';

function useReviewsPlaqueTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d')!;

    // Rich deep gallery slate backdrop
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle warm gold inner border
    ctx.strokeStyle = '#d4a353';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Header badge
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ ★ ★ ★ ★', canvas.width / 2, 102);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 30px sans-serif';
    ctx.fillText('KHAMSAT · SOUNDEALS', canvas.width / 2, 158);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 19px sans-serif';
    ctx.fillText('4.9 / 5.0 RATING · 150+ PROJECTS', canvas.width / 2, 196);

    // Stylized review cards on the plaque
    const cards = [
      { y: 245, quote: '“First-class tone & fast delivery!”', by: '— Khamsat 5.0 ★ (80+ Orders)' },
      { y: 365, quote: '“100% accurate Arabic diction.”', by: '— Soundeals Top Voice Talent' },
      { y: 485, quote: '“Broadcast-ready in under 12h!”', by: '— Corporate Brand Lead' },
    ];

    cards.forEach((c) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(46, c.y, canvas.width - 92, 92);

      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(46, c.y, 6, 92);

      ctx.fillStyle = '#f1f5f9';
      ctx.font = '600 20px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(c.quote, 68, c.y + 38);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 16px sans-serif';
      ctx.fillText(c.by, 68, c.y + 70);
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}

export function ReviewsPlaque({
  position = [-2.13, 1.78, 1.62],
}: {
  position?: [number, number, number];
}) {
  const { theme, lang, setActiveSection } = useStudioStore();
  const [hovered, setHovered] = useState(false);

  const galleryLightRef = useRef<THREE.PointLight>(null);
  const plaqueMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const texture = useReviewsPlaqueTexture();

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

  useFrame((_, delta) => {
    const speed = Math.min(delta * 4, 1);
    const isNight = theme === 'night';

    if (galleryLightRef.current) {
      galleryLightRef.current.intensity = THREE.MathUtils.lerp(
        galleryLightRef.current.intensity,
        isNight ? 0.95 : hovered ? 0.5 : 0.08,
        speed
      );
    }

    if (plaqueMatRef.current) {
      plaqueMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        plaqueMatRef.current.emissiveIntensity,
        hovered ? 0.45 : isNight ? 0.25 : 0.06,
        speed
      );
    }
  });

  const label =
    lang === 'ar' ? '⭐ آراء وتقييمات العملاء' : '⭐ Client Reviews & Ratings';

  return (
    <group
      name="reviews-plaque"
      position={position}
      rotation={[0, Math.PI / 2, 0]}
      onClick={(e) => {
        e.stopPropagation();
        setActiveSection('reviews');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Beveled Brushed-Brass Gallery Frame */}
      <RoundedBox
        args={[0.84, 1.02, 0.048]}
        radius={0.014}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={hovered ? '#facc15' : '#c99746'}
          roughness={0.22}
          metalness={0.9}
        />
      </RoundedBox>

      {/* Plaque face with 5-star review typography */}
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[0.74, 0.92]} />
        <meshStandardMaterial
          ref={plaqueMatRef}
          map={texture}
          emissiveMap={texture}
          emissive="#fef3c7"
          emissiveIntensity={0.06}
          roughness={0.35}
        />
      </mesh>

      {/* Slim brass picture light bar mounted above the plaque */}
      <mesh position={[0, 0.57, 0.06]} castShadow>
        <boxGeometry args={[0.36, 0.025, 0.035]} />
        <meshStandardMaterial color="#d4a353" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.57, 0.02]}>
        <boxGeometry args={[0.04, 0.02, 0.08]} />
        <meshStandardMaterial color="#b8893f" roughness={0.35} metalness={0.8} />
      </mesh>

      {/* Soft warm museum light illuminating the reviews plaque at night */}
      <pointLight
        ref={galleryLightRef}
        position={[0, 0.45, 0.28]}
        color="#fde68a"
        intensity={0.08}
        distance={2.0}
        decay={2}
      />

      {hovered && (
        <Html position={[0, 0.68, 0.08]} center distanceFactor={8}>
          <div className="pointer-events-none whitespace-nowrap rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950 shadow-lg">
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}
