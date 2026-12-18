import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useStudioStore } from '../../store/useStudioStore';
import { getWalnutWoodTextures } from '../../utils/proceduralTextures';
import { GltfProp } from './GltfProp';
import { OnAirSign } from './OnAirSign';

export function VocalBooth() {
  const { theme, lang, isPlayingAudio, setActiveSection } = useStudioStore();
  const [hovered, setHovered] = useState(false);

  const boothLightRef = useRef<THREE.PointLight>(null);
  const riserLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const micHeadRef = useRef<THREE.Group>(null);
  const micLedMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const walnutPbr = useMemo(() => getWalnutWoodTextures(), []);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    const speed = Math.min(delta * 4.5, 1);
    const isNight = theme === 'night';

    // Warm overhead vocal booth spotlight (brightly highlights the gold mic & script stand!)
    if (boothLightRef.current) {
      const targetIntensity = isPlayingAudio
        ? 5.2 + Math.sin(elapsed * 4) * 0.45
        : isNight
          ? 3.8
          : hovered
            ? 2.8
            : 1.9;
      boothLightRef.current.intensity = THREE.MathUtils.lerp(
        boothLightRef.current.intensity,
        targetIntensity,
        speed
      );
    }

    if (riserLedMatRef.current) {
      riserLedMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        riserLedMatRef.current.emissiveIntensity,
        isPlayingAudio ? 2.4 : isNight ? 1.6 : 0.2,
        speed
      );
    }

    if (micHeadRef.current) {
      micHeadRef.current.position.y = THREE.MathUtils.lerp(
        micHeadRef.current.position.y,
        1.42 + (hovered ? 0.03 : 0),
        speed
      );
    }

    if (micLedMatRef.current) {
      const pulse = isPlayingAudio
        ? 2.5 + Math.sin(elapsed * 6) * 0.9
        : hovered
          ? 2.5
          : 1.3;
      micLedMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        micLedMatRef.current.emissiveIntensity,
        pulse,
        speed
      );
    }
  });

  const label =
    lang === 'ar'
      ? '🎙️ كبينة التسجيل الصوتي · استمع للعينات'
      : '🎙️ Glass Vocal Booth · Listen to Voice Reels';

  const boothSlats = Array.from({ length: 14 }, (_, i) => -0.92 + i * 0.14);

  return (
    <group name="glass-vocal-booth" position={[3.02, 0, -1.42]}>
      {/* Elevated Floating Acoustic Isolation Riser (2.28m wide x 2.34m deep) */}
      <RoundedBox
        args={[2.28, 0.09, 2.34]}
        radius={0.018}
        smoothness={4}
        position={[0, 0.045, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#18202f" roughness={0.94} />
      </RoundedBox>

      {/* Warm LED Toe-Kick Strip under the front & left edges of the booth riser */}
      <mesh position={[0, 0.014, 1.168]}>
        <boxGeometry args={[2.18, 0.014, 0.014]} />
        <meshStandardMaterial
          ref={riserLedMatRef}
          color="#fde68a"
          emissive={isPlayingAudio ? '#ef4444' : '#f59e0b'}
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Framed Glass Skylight Booth Canopy + Warm Spotlight Fixture */}
      {/* 4 perimeter canopy beams leaving an open acoustic glass skylight in the center */}
      <mesh position={[0, 2.74, -1.11]} castShadow>
        <boxGeometry args={[2.28, 0.08, 0.12]} />
        <meshStandardMaterial color="#18202f" roughness={0.65} metalness={0.45} />
      </mesh>
      <mesh position={[0, 2.74, 1.11]} castShadow>
        <boxGeometry args={[2.28, 0.08, 0.12]} />
        <meshStandardMaterial color="#18202f" roughness={0.65} metalness={0.45} />
      </mesh>
      <mesh position={[-1.08, 2.74, 0]} castShadow>
        <boxGeometry args={[0.12, 0.08, 2.12]} />
        <meshStandardMaterial color="#18202f" roughness={0.65} metalness={0.45} />
      </mesh>
      <mesh position={[1.08, 2.74, 0]} castShadow>
        <boxGeometry args={[0.12, 0.08, 2.12]} />
        <meshStandardMaterial color="#18202f" roughness={0.65} metalness={0.45} />
      </mesh>
      {/* Overhead glass skylight panel */}
      <mesh position={[0, 2.75, 0]}>
        <boxGeometry args={[2.04, 0.018, 2.1]} />
        <meshPhysicalMaterial
          color="#e0f2fe"
          transparent
          opacity={0.14}
          roughness={0.05}
        />
      </mesh>
      {/* Center overhead spotlight bar & glowing puck */}
      <mesh position={[0, 2.72, 0.05]}>
        <boxGeometry args={[2.06, 0.035, 0.08]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.8} />
      </mesh>
      <mesh position={[0, 2.69, 0.05]}>
        <cylinderGeometry args={[0.14, 0.16, 0.02, 24]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fbbf24"
          emissiveIntensity={theme === 'night' || isPlayingAudio ? 2.6 : 1.2}
        />
      </mesh>
      <pointLight
        ref={boothLightRef}
        position={[-0.05, 2.25, 0.15]}
        color="#ffd28a"
        intensity={1.9}
        distance={5.0}
        decay={1.8}
      />

      {/* Interior Back Acoustic Wall Treatment inside the Booth (Walnut Diffuser Slats + Wedge Foam) */}
      <mesh position={[0, 1.41, -1.13]} receiveShadow>
        <boxGeometry args={[2.16, 2.56, 0.03]} />
        <meshStandardMaterial color="#0f172a" roughness={0.96} />
      </mesh>
      {boothSlats.map((sx, idx) => (
        <mesh key={idx} position={[sx, 1.41, -1.1]} castShadow receiveShadow>
          <boxGeometry args={[0.055, 2.48, 0.04]} />
          <meshStandardMaterial
            map={walnutPbr.map}
            bumpMap={walnutPbr.bumpMap}
            bumpScale={0.008}
            roughness={0.48}
          />
        </mesh>
      ))}

      {/* Left Partition Wall between Control Room & Vocal Booth (Half-Wall + Studio Observation Window) */}
      {/* Lower insulated acoustic wall */}
      <mesh position={[-1.11, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.07, 0.9, 2.28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>
      {/* Walnut sill along observation glass */}
      <mesh position={[-1.11, 0.98, 0]} castShadow>
        <boxGeometry args={[0.11, 0.035, 2.28]} />
        <meshStandardMaterial map={walnutPbr.map} roughness={0.45} />
      </mesh>
      {/* Double-pane Control-Room Observation Glass */}
      <mesh position={[-1.11, 1.84, 0]}>
        <boxGeometry args={[0.02, 1.68, 2.2]} />
        <meshPhysicalMaterial
          color="#e0f2fe"
          transparent
          opacity={0.16}
          roughness={0.04}
          metalness={0.1}
        />
      </mesh>

      {/* Right & Front Steel-and-Glass Acoustic Walls (Crystal clear for camera sightlines!) */}
      {/* Corner & door steel pillars */}
      {[
        [-1.11, -1.14],
        [1.11, -1.14],
        [1.11, 1.14],
        [-1.11, 1.14],
        [-0.36, 1.14],
        [0.48, 1.14],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 1.41, pz]} castShadow>
          <boxGeometry args={[0.06, 2.62, 0.06]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.82} />
        </mesh>
      ))}

      {/* Right Panoramic Glass Wall (x = +1.11) */}
      <mesh position={[1.11, 1.41, 0]}>
        <boxGeometry args={[0.018, 2.56, 2.22]} />
        <meshPhysicalMaterial
          color="#e0f2fe"
          transparent
          opacity={0.14}
          roughness={0.04}
          metalness={0.1}
        />
      </mesh>

      {/* Front Fixed Glass Side Panels flanking the Booth Doorway (z = +1.14) */}
      <mesh position={[-0.74, 1.41, 1.14]}>
        <boxGeometry args={[0.7, 2.56, 0.018]} />
        <meshPhysicalMaterial
          color="#e0f2fe"
          transparent
          opacity={0.16}
          roughness={0.04}
          metalness={0.1}
        />
      </mesh>
      <mesh position={[0.8, 1.41, 1.14]}>
        <boxGeometry args={[0.58, 2.56, 0.018]} />
        <meshPhysicalMaterial
          color="#e0f2fe"
          transparent
          opacity={0.16}
          roughness={0.04}
          metalness={0.1}
        />
      </mesh>

      {/* Hinged Acoustic Glass Booth Door (Swung wide open at ~58 deg for unobstructed mic sightlines!) */}
      <group position={[-0.34, 1.38, 1.14]} rotation={[0, -1.02, 0]}>
        {/* Top & bottom door steel rails */}
        <mesh position={[0.41, 1.24, 0]} castShadow>
          <boxGeometry args={[0.82, 0.05, 0.045]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.82} />
        </mesh>
        <mesh position={[0.41, -1.24, 0]} castShadow>
          <boxGeometry args={[0.82, 0.06, 0.045]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.82} />
        </mesh>
        <mesh position={[0.8, 0, 0]} castShadow>
          <boxGeometry args={[0.045, 2.52, 0.045]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.82} />
        </mesh>
        {/* Glass door panel */}
        <mesh position={[0.41, 0, 0]}>
          <boxGeometry args={[0.76, 2.42, 0.016]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            transparent
            opacity={0.18}
            roughness={0.04}
            metalness={0.1}
          />
        </mesh>
        {/* Brushed-brass studio pull bar handle */}
        <mesh position={[0.72, 0, 0.04]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.36, 14]} />
          <meshStandardMaterial color="#d4a353" roughness={0.22} metalness={0.92} />
        </mesh>
      </group>

      {/* Glowing ON AIR Broadcast Lightbox mounted right over the Vocal Booth Doorway! */}
      <OnAirSign position={[0.06, 2.86, 1.22]} />

      {/* HERO RECORDING RIG INSIDE THE BOOTH (Click anywhere inside booth -> Voice Reels!) */}
      <group
        name="booth-recording-rig"
        onClick={(e) => {
          e.stopPropagation();
          setActiveSection('reels');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {/* Heavy cast-iron tripod/round studio floor mic stand */}
        <mesh position={[-0.08, 0.11, -0.05]} castShadow>
          <cylinderGeometry args={[0.19, 0.21, 0.03, 28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.32} metalness={0.82} />
        </mesh>
        <mesh position={[-0.08, 0.78, -0.05]} castShadow>
          <cylinderGeometry args={[0.014, 0.016, 1.32, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.28} metalness={0.88} />
        </mesh>
        {/* Brushed-brass boom clutch */}
        <mesh position={[-0.08, 1.42, -0.05]} castShadow>
          <sphereGeometry args={[0.028, 16, 16]} />
          <meshStandardMaterial color="#d4a353" roughness={0.22} metalness={0.92} />
        </mesh>

        {/* Gold-Capsule Condenser Mic + Curved Acoustic Reflection Shield + Pop Filter */}
        <group
          ref={micHeadRef}
          position={[-0.08, 1.42, 0.06]}
          rotation={[0, 0.12, 0]}
        >
          {/* Curved Studio Acoustic Reflection Shield */}
          <group position={[0, 0.02, -0.04]} rotation={[0, Math.PI * 1.07, 0]}>
            <mesh castShadow>
              <cylinderGeometry
                args={[0.175, 0.175, 0.24, 28, 1, true, 0, Math.PI * 0.86]}
              />
              <meshStandardMaterial
                color="#1e293b"
                roughness={0.35}
                metalness={0.8}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh>
              <cylinderGeometry
                args={[0.165, 0.165, 0.22, 28, 1, true, 0.03, Math.PI * 0.8]}
              />
              <meshStandardMaterial
                color="#0f172a"
                roughness={0.96}
                side={THREE.DoubleSide}
              />
            </mesh>
            {[0.12, -0.12].map((sy) => (
              <mesh key={sy} position={[0, sy, 0]}>
                <cylinderGeometry
                  args={[0.177, 0.177, 0.009, 28, 1, true, 0, Math.PI * 0.86]}
                />
                <meshStandardMaterial
                  color="#d4a353"
                  roughness={0.22}
                  metalness={0.92}
                  side={THREE.DoubleSide}
                />
              </mesh>
            ))}
          </group>

          {/* Dual-ring Brushed-Brass Shock Mount */}
          {[-0.025, -0.07].map((ry) => (
            <mesh
              key={ry}
              position={[0, ry, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <torusGeometry args={[0.056, 0.006, 12, 28]} />
              <meshStandardMaterial color="#d4a353" roughness={0.22} metalness={0.92} />
            </mesh>
          ))}

          {/* Condenser Mic Body & Gold Capsule */}
          <mesh position={[0, -0.04, 0]} castShadow>
            <cylinderGeometry args={[0.034, 0.031, 0.165, 28]} />
            <meshStandardMaterial
              color={hovered ? '#475569' : '#1e293b'}
              roughness={0.24}
              metalness={0.86}
            />
          </mesh>
          <mesh position={[0, 0.058, 0]} castShadow>
            <capsuleGeometry args={[0.033, 0.052, 12, 24]} />
            <meshStandardMaterial
              color="#eab354"
              roughness={0.2}
              metalness={0.94}
            />
          </mesh>

          {/* Status LED */}
          <mesh position={[0, -0.01, 0.035]}>
            <sphereGeometry args={[0.008, 10, 10]} />
            <meshStandardMaterial
              ref={micLedMatRef}
              color={isPlayingAudio ? '#ef4444' : '#34d399'}
              emissive={isPlayingAudio ? '#ef4444' : '#10b981'}
              emissiveIntensity={1.5}
            />
          </mesh>

          {/* Pop Filter */}
          <group position={[0, 0.03, 0.11]}>
            <mesh castShadow>
              <torusGeometry args={[0.064, 0.006, 12, 28]} />
              <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.75} />
            </mesh>
            <mesh>
              <circleGeometry args={[0.06, 28]} />
              <meshStandardMaterial
                color="#0f172a"
                transparent
                opacity={0.7}
                roughness={0.9}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </group>

        {/* Angled Walnut Voice-Over Script Stand with Illuminated Script Sheets */}
        <group position={[0.42, 0.09, 0.1]} rotation={[0, -0.48, 0]}>
          <mesh position={[0, 0.015, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.15, 0.025, 20]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.56, 0]} castShadow>
            <cylinderGeometry args={[0.011, 0.012, 1.08, 14]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.85} />
          </mesh>
          {/* Tilted walnut script tray */}
          <group position={[0, 1.12, 0]} rotation={[0.58, 0, 0]}>
            <RoundedBox
              args={[0.44, 0.32, 0.02]}
              radius={0.006}
              smoothness={3}
              castShadow
            >
              <meshStandardMaterial map={walnutPbr.map} roughness={0.46} />
            </RoundedBox>
            {/* White voice-over script pages */}
            <mesh position={[-0.02, 0.01, 0.014]} rotation={[0, 0, 0.03]}>
              <planeGeometry args={[0.24, 0.28]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.85} />
            </mesh>
            <mesh position={[0.05, -0.01, 0.016]} rotation={[0, 0, -0.04]}>
              <planeGeometry args={[0.24, 0.28]} />
              <meshStandardMaterial color="#ffffff" roughness={0.85} />
            </mesh>
          </group>
        </group>

        {/* Tall Studio Performer Stool inside the Vocal Booth */}
        <Suspense fallback={null}>
          <GltfProp
            url="/models/stoolBar.glb"
            position={[-0.36, 0.09, 0.52]}
            rotation={[0, 0.4, 0]}
            targetHeight={0.68}
            overrideColor="#334155"
          />
        </Suspense>

        {/* Generous invisible booth click hitbox for Voice Reels */}
        <mesh position={[0, 1.25, 0.1]}>
          <boxGeometry args={[1.6, 2.0, 1.6]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {hovered && (
          <Html position={[0, 2.1, 0.35]} center distanceFactor={9}>
            <div className="pointer-events-none whitespace-nowrap rounded-full bg-amber-500 px-3.5 py-1 text-xs font-bold text-slate-950 shadow-lg">
              {label}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
