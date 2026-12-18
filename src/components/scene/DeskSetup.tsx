import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useStudioStore } from '../../store/useStudioStore';
import { getWalnutWoodTextures } from '../../utils/proceduralTextures';
import { GltfProp } from './GltfProp';

function useDawScreenTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { canvas, ctx, texture };
  }, []);
}

export function DeskSetup() {
  const {
    theme,
    lang,
    lampOverride,
    isPlayingAudio,
    setActiveSection,
    toggleLamp,
  } = useStudioStore();

  const [hoveredItem, setHoveredItem] = useState<
    'monitor' | 'contact' | 'lamp' | null
  >(null);

  const isLampOn = lampOverride !== null ? lampOverride : theme === 'night';

  const lampLightRef = useRef<THREE.PointLight>(null);
  const bulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const monitorLightRef = useRef<THREE.PointLight>(null);
  const deskLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lastDrawRef = useRef(0);

  const walnutPbr = useMemo(() => getWalnutWoodTextures(), []);
  const { canvas, ctx, texture: dawTexture } = useDawScreenTexture();

  useEffect(() => {
    document.body.style.cursor = hoveredItem ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredItem]);

  useEffect(() => {
    return () => {
      dawTexture.dispose();
    };
  }, [dawTexture]);

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    const speed = Math.min(delta * 5, 1);
    const isNight = theme === 'night';

    if (lampLightRef.current) {
      lampLightRef.current.intensity = THREE.MathUtils.lerp(
        lampLightRef.current.intensity,
        isLampOn ? (isNight ? 3.1 : 1.35) : 0,
        speed
      );
    }
    if (bulbMatRef.current) {
      bulbMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        bulbMatRef.current.emissiveIntensity,
        isLampOn ? 2.6 : 0.05,
        speed
      );
    }
    if (monitorLightRef.current) {
      monitorLightRef.current.intensity = THREE.MathUtils.lerp(
        monitorLightRef.current.intensity,
        isNight ? 1.1 : 0.22,
        speed
      );
    }
    if (deskLedMatRef.current) {
      deskLedMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        deskLedMatRef.current.emissiveIntensity,
        isNight ? 2.1 : 0.15,
        speed
      );
    }

    if (elapsed - lastDrawRef.current > 0.055) {
      lastDrawRef.current = elapsed;

      ctx.fillStyle = '#070c18';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Top DAW transport bar
      ctx.fillStyle = '#111a2e';
      ctx.fillRect(0, 0, canvas.width, 34);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(22, 17, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('GIBREEL VOICE STUDIO · PRO DAW', 38, 22);

      ctx.fillStyle = isPlayingAudio ? '#34d399' : '#fbbf24';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(isPlayingAudio ? '● ON AIR' : '24-BIT / 96k', 405, 22);

      const tracks = [
        { y: 68, color: '#38bdf8', label: 'VOX LEAD', amp: isPlayingAudio ? 24 : 16, freq: 0.32 },
        { y: 132, color: '#fbbf24', label: 'SPOT MIX', amp: isPlayingAudio ? 22 : 14, freq: 0.24 },
        { y: 196, color: '#a78bfa', label: 'AMBIENCE', amp: isPlayingAudio ? 16 : 10, freq: 0.41 },
      ];

      tracks.forEach((tr, idx) => {
        ctx.fillStyle = '#0d1526';
        ctx.fillRect(14, tr.y - 24, 484, 48);

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText(tr.label, 22, tr.y - 10);

        ctx.fillStyle = tr.color;
        const bars = 46;
        for (let i = 0; i < bars; i++) {
          const wave =
            Math.abs(
              Math.sin(
                i * tr.freq +
                  elapsed * (isPlayingAudio ? 4.8 : 1.7) +
                  idx * 1.4
              ) * Math.cos(i * 0.14 - elapsed * 0.8)
            ) *
              tr.amp +
            3;
          ctx.fillRect(98 + i * 8.4, tr.y - wave, 5, wave * 2);
        }
      });

      const playheadX = 98 + ((elapsed * (isPlayingAudio ? 45 : 18)) % 390);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(playheadX, 34);
      ctx.lineTo(playheadX, 246);
      ctx.stroke();

      dawTexture.needsUpdate = true;
    }
  });

  const labels = {
    monitor: lang === 'ar' ? '🎬 الأعمال والمشاريع' : '🎬 Featured Projects',
    contact: lang === 'ar' ? '📩 احجز جلسة / تواصل' : '📩 Book & Contact',
    lamp:
      lang === 'ar'
        ? isLampOn
          ? '💡 أطفئ مصباح المكتب'
          : '💡 أشعل مصباح المكتب'
        : isLampOn
          ? '💡 Turn Desk Lamp Off'
          : '💡 Turn Desk Lamp On',
  };

  return (
    <group name="desk-setup" position={[0.04, 0, -1.62]}>
      {/* Main Studio Desk with Beveled Walnut Tabletop & Rear LED Strip */}
      <group name="studio-desk">
        <RoundedBox
          args={[2.32, 0.058, 0.88]}
          radius={0.016}
          smoothness={4}
          position={[0, 0.74, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={walnutPbr.map}
            bumpMap={walnutPbr.bumpMap}
            bumpScale={0.008}
            roughness={0.44}
            metalness={0.06}
          />
        </RoundedBox>

        {/* Warm Amber Rear-Edge LED Bias Strip along back of desk */}
        <mesh position={[0, 0.735, -0.435]}>
          <boxGeometry args={[2.16, 0.016, 0.015]} />
          <meshStandardMaterial
            ref={deskLedMatRef}
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={0.15}
          />
        </mesh>

        {/* Powder-coated charcoal steel sled legs */}
        {[-1.04, 1.04].map((xPos) => (
          <group key={xPos} position={[xPos, 0, 0]}>
            <mesh position={[0, 0.36, -0.35]} castShadow receiveShadow>
              <boxGeometry args={[0.052, 0.72, 0.052]} />
              <meshStandardMaterial color="#18202f" roughness={0.36} metalness={0.78} />
            </mesh>
            <mesh position={[0, 0.36, 0.35]} castShadow receiveShadow>
              <boxGeometry args={[0.052, 0.72, 0.052]} />
              <meshStandardMaterial color="#18202f" roughness={0.36} metalness={0.78} />
            </mesh>
            <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.052, 0.04, 0.76]} />
              <meshStandardMaterial color="#18202f" roughness={0.36} metalness={0.78} />
            </mesh>
          </group>
        ))}

        {/* Under-desk cable management tray */}
        <mesh position={[0, 0.58, -0.35]} castShadow receiveShadow>
          <boxGeometry args={[2.02, 0.075, 0.035]} />
          <meshStandardMaterial color="#18202f" roughness={0.42} metalness={0.7} />
        </mesh>

        {/* Beveled Wool-Felt Studio Desk Pad */}
        <RoundedBox
          args={[1.08, 0.01, 0.45]}
          radius={0.004}
          smoothness={3}
          position={[0.04, 0.773, 0.14]}
          receiveShadow
        >
          <meshStandardMaterial color="#161e2e" roughness={0.94} />
        </RoundedBox>
      </group>

      {/* Widescreen Studio DAW Display (Clickable -> Projects) */}
      <group
        name="daw-monitor"
        position={[0.04, 0.77, -0.18]}
        onClick={(e) => {
          e.stopPropagation();
          setActiveSection('projects');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('monitor');
        }}
        onPointerOut={() => setHoveredItem(null)}
      >
        {/* Walnut monitor riser shelf */}
        <RoundedBox
          args={[0.98, 0.026, 0.24]}
          radius={0.008}
          smoothness={3}
          position={[0, 0.055, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={walnutPbr.map}
            bumpMap={walnutPbr.bumpMap}
            bumpScale={0.006}
            roughness={0.46}
          />
        </RoundedBox>
        {[-0.42, 0.42].map((x) => (
          <mesh key={x} position={[x, 0.024, 0]} castShadow>
            <boxGeometry args={[0.028, 0.048, 0.2]} />
            <meshStandardMaterial color="#18202f" roughness={0.4} metalness={0.75} />
          </mesh>
        ))}

        {/* Anodized aluminum monitor arm neck */}
        <mesh position={[0, 0.19, -0.03]} castShadow>
          <boxGeometry args={[0.065, 0.25, 0.035]} />
          <meshStandardMaterial color="#334155" roughness={0.28} metalness={0.85} />
        </mesh>

        {/* Slim beveled pro display bezel */}
        <RoundedBox
          args={[0.98, 0.5, 0.032]}
          radius={0.012}
          smoothness={4}
          position={[0, 0.37, 0.01]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={hoveredItem === 'monitor' ? '#334155' : '#0f172a'}
            roughness={0.28}
            metalness={0.72}
          />
        </RoundedBox>

        {/* Live Animated DAW Screen */}
        <mesh position={[0, 0.37, 0.028]}>
          <planeGeometry args={[0.93, 0.45]} />
          <meshStandardMaterial
            map={dawTexture}
            emissiveMap={dawTexture}
            emissive="#ffffff"
            emissiveIntensity={theme === 'night' ? 1.05 : 0.6}
            roughness={0.15}
          />
        </mesh>

        <pointLight
          ref={monitorLightRef}
          position={[0, 0.35, 0.32]}
          color="#60a5fa"
          intensity={0.22}
          distance={2.2}
          decay={2}
        />

        {hoveredItem === 'monitor' && (
          <Html position={[0, 0.74, 0.05]} center distanceFactor={8}>
            <div className="pointer-events-none whitespace-nowrap rounded-full bg-slate-900/90 px-3 py-1 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
              {labels.monitor}
            </div>
          </Html>
        )}
      </group>

      {/* Low-Profile Aluminum Mechanical Keyboard, Mixing Fader Surface & Mouse */}
      <group position={[0.04, 0.778, 0.16]}>
        {/* 8-Channel Motorized Mixing Fader Control Surface */}
        <RoundedBox
          args={[0.34, 0.024, 0.16]}
          radius={0.006}
          smoothness={3}
          position={[-0.36, 0.012, -0.01]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.75} />
        </RoundedBox>
        {Array.from({ length: 8 }, (_, i) => -0.49 + i * 0.037).map((fx, i) => (
          <mesh
            key={i}
            position={[fx, 0.028, -0.02 + ((i * 3) % 5) * 0.012]}
            castShadow
          >
            <boxGeometry args={[0.014, 0.012, 0.022]} />
            <meshStandardMaterial
              color={i === 0 ? '#ef4444' : '#e2e8f0'}
              roughness={0.25}
              metalness={0.8}
            />
          </mesh>
        ))}

        <RoundedBox
          args={[0.38, 0.02, 0.13]}
          radius={0.006}
          smoothness={3}
          position={[0.06, 0.01, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#e2e8f0" roughness={0.32} metalness={0.65} />
        </RoundedBox>
        <mesh position={[0.06, 0.022, 0]} castShadow>
          <boxGeometry args={[0.34, 0.008, 0.1]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        <RoundedBox
          args={[0.062, 0.024, 0.1]}
          radius={0.01}
          smoothness={4}
          position={[0.34, 0.012, 0.02]}
          castShadow
        >
          <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.4} />
        </RoundedBox>
      </group>

      {/* Pair of Matte-Charcoal Studio Reference Monitors on Isolation Pads */}
      {[-0.72, 0.78].map((sx, idx) => (
        <group key={sx} position={[sx, 0.77, -0.2]}>
          {/* Acoustic foam speaker isolation pad */}
          <mesh position={[0, 0.018, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 0.036, 0.24]} />
            <meshStandardMaterial color="#111827" roughness={0.95} />
          </mesh>
          <Suspense fallback={null}>
            <GltfProp
              url="/models/speakerSmall.glb"
              position={[0, 0.036, 0]}
              rotation={[0, idx === 0 ? 0.28 : -0.28, 0]}
              targetHeight={0.32}
              overrideColor="#1e293b"
            />
          </Suspense>
        </group>
      ))}

      {/* Brushed-Aluminum Audio Interface & Studio Headphones (Clickable -> Contact) */}
      <group
        name="audio-interface-and-headphones"
        position={[0.68, 0.77, 0.17]}
        onClick={(e) => {
          e.stopPropagation();
          setActiveSection('contact');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('contact');
        }}
        onPointerOut={() => setHoveredItem(null)}
      >
        <RoundedBox
          args={[0.24, 0.064, 0.145]}
          radius={0.01}
          smoothness={4}
          position={[0, 0.032, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={hoveredItem === 'contact' ? '#dc2626' : '#991b1b'}
            roughness={0.26}
            metalness={0.78}
          />
        </RoundedBox>
        <mesh position={[0, 0.032, 0.074]}>
          <boxGeometry args={[0.215, 0.048, 0.004]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.5} />
        </mesh>
        {[-0.06, -0.01, 0.05].map((kx) => (
          <mesh
            key={kx}
            position={[kx, 0.032, 0.084]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.013, 0.013, 0.016, 16]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.22} metalness={0.9} />
          </mesh>
        ))}
        <mesh position={[0.085, 0.044, 0.078]}>
          <sphereGeometry args={[0.006, 10, 10]} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={2.2}
          />
        </mesh>

        {/* Studio Reference Headphones on Brushed Metal Stand */}
        <group position={[0.22, 0, -0.04]} rotation={[0, -0.45, 0]}>
          <mesh position={[0, 0.01, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.065, 0.018, 24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.009, 0.009, 0.26, 14]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.22} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.21, 0]} castShadow>
            <torusGeometry args={[0.075, 0.013, 14, 28, Math.PI]} />
            <meshStandardMaterial color="#0f172a" roughness={0.55} />
          </mesh>
          {[-0.075, 0.075].map((ex) => (
            <mesh
              key={ex}
              position={[ex, 0.16, 0]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.044, 0.044, 0.034, 24]} />
              <meshStandardMaterial color="#1e293b" roughness={0.32} metalness={0.65} />
            </mesh>
          ))}
        </group>

        {hoveredItem === 'contact' && (
          <Html position={[0.08, 0.36, 0]} center distanceFactor={8}>
            <div className="pointer-events-none whitespace-nowrap rounded-full bg-slate-900/90 px-3 py-1 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
              {labels.contact}
            </div>
          </Html>
        )}
      </group>

      {/* Brushed-Brass & Matte-Charcoal Architect Desk Lamp (Click to toggle!) */}
      <group
        name="desk-lamp"
        position={[1.0, 0.77, -0.18]}
        rotation={[0, -0.6, 0]}
        onClick={(e) => {
          e.stopPropagation();
          toggleLamp();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredItem('lamp');
        }}
        onPointerOut={() => setHoveredItem(null)}
      >
        <mesh position={[0, 0.018, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.095, 0.034, 28]} />
          <meshStandardMaterial color="#18202f" roughness={0.3} metalness={0.78} />
        </mesh>
        <mesh position={[-0.04, 0.18, 0]} rotation={[0, 0, 0.25]} castShadow>
          <cylinderGeometry args={[0.011, 0.011, 0.34, 14]} />
          <meshStandardMaterial color="#d4a353" roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[-0.14, 0.38, 0]} rotation={[0, 0, 0.92]} castShadow>
          <cylinderGeometry args={[0.01, 0.01, 0.28, 14]} />
          <meshStandardMaterial color="#d4a353" roughness={0.22} metalness={0.92} />
        </mesh>
        <mesh position={[-0.26, 0.42, 0]} rotation={[0, 0, -0.42]} castShadow>
          <coneGeometry args={[0.098, 0.145, 28, 1, true]} />
          <meshStandardMaterial
            color={hoveredItem === 'lamp' ? '#334155' : '#18202f'}
            roughness={0.28}
            metalness={0.72}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[-0.27, 0.39, 0]}>
          <sphereGeometry args={[0.036, 16, 16]} />
          <meshStandardMaterial
            ref={bulbMatRef}
            color="#fef3c7"
            emissive="#fbbf24"
            emissiveIntensity={isLampOn ? 2.6 : 0.05}
          />
        </mesh>
        <pointLight
          ref={lampLightRef}
          position={[-0.32, 0.32, 0.05]}
          color="#ffb75e"
          intensity={isLampOn ? 2.5 : 0}
          distance={3.8}
          decay={2}
        />

        {hoveredItem === 'lamp' && (
          <Html position={[-0.22, 0.62, 0]} center distanceFactor={8}>
            <div className="pointer-events-none whitespace-nowrap rounded-full bg-slate-900/90 px-3 py-1 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
              {labels.lamp}
            </div>
          </Html>
        )}
      </group>

      {/* Ceramic Studio Mug on Walnut Coaster */}
      <group position={[-0.72, 0.77, 0.24]}>
        <mesh position={[0, 0.005, 0]} receiveShadow>
          <cylinderGeometry args={[0.052, 0.052, 0.008, 20]} />
          <meshStandardMaterial
            map={walnutPbr.map}
            roughness={0.55}
          />
        </mesh>
        <mesh position={[0, 0.052, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.036, 0.092, 24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.034, 20]} />
          <meshStandardMaterial color="#2c180c" roughness={0.12} />
        </mesh>
        <mesh position={[0.042, 0.052, 0]}>
          <torusGeometry args={[0.024, 0.007, 10, 20, Math.PI]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.22} />
        </mesh>
      </group>

      {/* CC0 Ergonomic Studio Chair */}
      <Suspense fallback={null}>
        <GltfProp
          url="/models/chairDesk.glb"
          position={[0.08, 0, 0.88]}
          rotation={[0, Math.PI + 0.3, 0]}
          targetHeight={0.94}
          overrideColor="#263145"
        />
      </Suspense>
    </group>
  );
}
