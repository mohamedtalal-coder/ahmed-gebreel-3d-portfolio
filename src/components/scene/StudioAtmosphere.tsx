import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useStudioStore } from '../../store/useStudioStore';

function useRadialGlowTexture(innerHex: string, midHex: string) {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
    grad.addColorStop(0, innerHex);
    grad.addColorStop(0.4, midHex);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [innerHex, midHex]);
}

/**
 * Adds tactile atmosphere with zero heavy post-processing overhead:
 * - Floating golden dust motes dancing inside the Day window sunbeam
 * - Soft additive glow halos around the ON AIR sign & desk lamp at Night
 */
export function StudioAtmosphere() {
  const { theme, isPlayingAudio, lampOverride } = useStudioStore();

  const onAirHaloRef = useRef<THREE.SpriteMaterial>(null);
  const lampHaloRef = useRef<THREE.SpriteMaterial>(null);

  const redGlowTex = useRadialGlowTexture(
    'rgba(244, 63, 94, 0.75)',
    'rgba(239, 68, 68, 0.25)'
  );
  const warmGlowTex = useRadialGlowTexture(
    'rgba(251, 191, 36, 0.65)',
    'rgba(245, 158, 11, 0.18)'
  );

  useEffect(() => {
    return () => {
      redGlowTex.dispose();
      warmGlowTex.dispose();
    };
  }, [redGlowTex, warmGlowTex]);

  const isLampOn = lampOverride !== null ? lampOverride : theme === 'night';

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    const speed = Math.min(delta * 4, 1);
    const onAirLit = theme === 'night' || isPlayingAudio;

    if (onAirHaloRef.current) {
      const pulse = isPlayingAudio ? Math.sin(elapsed * 4.5) * 0.12 : 0;
      onAirHaloRef.current.opacity = THREE.MathUtils.lerp(
        onAirHaloRef.current.opacity,
        onAirLit ? 0.52 + pulse : 0,
        speed
      );
    }

    if (lampHaloRef.current) {
      lampHaloRef.current.opacity = THREE.MathUtils.lerp(
        lampHaloRef.current.opacity,
        isLampOn ? (theme === 'night' ? 0.48 : 0.16) : 0,
        speed
      );
    }
  });

  return (
    <group name="studio-atmosphere" position={[0, -1.1, 0]}>
      {/* Gentle floating dust motes catching sunlight inside the Terrace Doorway shaft */}
      <Sparkles
        position={[-0.65, 1.2, -0.5]}
        scale={[2.6, 2.0, 2.0]}
        count={theme === 'day' ? 32 : 18}
        size={theme === 'day' ? 2.2 : 1.4}
        speed={0.25}
        opacity={theme === 'day' ? 0.55 : 0.22}
        color={theme === 'day' ? '#fef08a' : '#93c5fd'}
      />

      {/* Soft additive crimson bloom halo over the Vocal Booth ON AIR sign */}
      <sprite position={[3.08, 2.86, -0.05]} scale={[1.85, 0.9, 1]}>
        <spriteMaterial
          ref={onAirHaloRef}
          map={redGlowTex}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Soft warm amber glow halo around the Control Desk Lamp bulb */}
      <sprite position={[0.78, 1.15, -1.62]} scale={[1.15, 1.15, 1]}>
        <spriteMaterial
          ref={lampHaloRef}
          map={warmGlowTex}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}
