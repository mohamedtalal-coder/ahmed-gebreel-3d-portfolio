import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import { Moon, Sun } from 'lucide-react';
import * as THREE from 'three';
import { useStudioStore } from '../../store/useStudioStore';
import {
  getFeatheredBeamTexture,
  getOakPlankTextures,
  getWallPlasterBumpMap,
  getWalnutWoodTextures,
} from '../../utils/proceduralTextures';
import { ClientLounge } from './ClientLounge';
import { DeskSetup } from './DeskSetup';
import { GltfProp } from './GltfProp';
import { OutdoorTerrace } from './OutdoorTerrace';
import { StudioTooltip } from './StudioTooltip';
import { VocalBooth } from './VocalBooth';

const DAY_BEAM_COLOR = new THREE.Color('#fff2c6');
const NIGHT_BEAM_COLOR = new THREE.Color('#8ab4f8');

function FrenchTerraceDoor({ side }: { side: 'back' | 'front' }) {
  const dir = side === 'back' ? 1 : -1;
  const centerZ = dir * 0.48;
  const handleZ = dir * 0.88;

  return (
    <group>
      {/* Top & bottom full-height door rails */}
      <mesh position={[0, 1.16, centerZ]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 0.07, 0.96]} />
        <meshStandardMaterial color="#1e293b" roughness={0.36} metalness={0.78} />
      </mesh>
      <mesh position={[0, -1.16, centerZ]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 0.08, 0.96]} />
        <meshStandardMaterial color="#1e293b" roughness={0.36} metalness={0.78} />
      </mesh>
      {/* Vertical door stiles */}
      <mesh position={[0, 0, dir * 0.035]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 2.38, 0.07]} />
        <meshStandardMaterial color="#1e293b" roughness={0.36} metalness={0.78} />
      </mesh>
      <mesh position={[0, 0, dir * 0.925]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 2.38, 0.07]} />
        <meshStandardMaterial color="#1e293b" roughness={0.36} metalness={0.78} />
      </mesh>
      {/* Architectural transom bars */}
      {[-0.38, 0.38].map((my) => (
        <mesh key={my} position={[0, my, centerZ]} castShadow>
          <boxGeometry args={[0.04, 0.03, 0.88]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
        </mesh>
      ))}
      {/* Full-height double-glazed terrace glass */}
      <mesh position={[0, 0, centerZ]}>
        <boxGeometry args={[0.016, 2.26, 0.86]} />
        <meshPhysicalMaterial
          color="#e0f2fe"
          transparent
          opacity={0.2}
          roughness={0.05}
          metalness={0.1}
        />
      </mesh>
      {/* Brushed-brass lever handle */}
      <mesh position={[0.048, -0.05, handleZ]}>
        <boxGeometry args={[0.035, 0.14, 0.025]} />
        <meshStandardMaterial color="#d4a353" roughness={0.22} metalness={0.9} />
      </mesh>
    </group>
  );
}

function AcousticWedgeTile({
  position,
  vertical = false,
}: {
  position: [number, number, number];
  vertical?: boolean;
}) {
  const ridges = [-0.135, -0.045, 0.045, 0.135];
  return (
    <group position={position} rotation={[0, 0, vertical ? Math.PI / 2 : 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.36, 0.36, 0.028]} />
        <meshStandardMaterial color="#1e2433" roughness={0.95} />
      </mesh>
      {ridges.map((ry, i) => (
        <mesh
          key={i}
          position={[0, ry, 0.024]}
          rotation={[Math.PI / 4, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.35, 0.052, 0.052]} />
          <meshStandardMaterial color="#283044" roughness={0.93} />
        </mesh>
      ))}
    </group>
  );
}

export function StudioRoom() {
  const { theme, lang, toggleTheme } = useStudioStore();
  const [doorHovered, setDoorHovered] = useState(false);

  const backDoorRef = useRef<THREE.Group>(null);
  const frontDoorRef = useRef<THREE.Group>(null);
  const beamMat1Ref = useRef<THREE.MeshBasicMaterial>(null);
  const beamMat2Ref = useRef<THREE.MeshBasicMaterial>(null);
  const wallLedMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const oakPbr = useMemo(() => getOakPlankTextures(), []);
  const walnutPbr = useMemo(() => getWalnutWoodTextures(), []);
  const plasterBump = useMemo(() => getWallPlasterBumpMap(), []);
  const beamTex = useMemo(() => getFeatheredBeamTexture(), []);

  useEffect(() => {
    document.body.style.cursor = doorHovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [doorHovered]);

  useFrame((state, delta) => {
    const isDay = theme === 'day';
    const elapsed = state.clock.elapsedTime;
    const speed = Math.min(delta * 3.0, 1);

    // Day: doors swing wide open with gentle breeze; Night: 100% flush closed (0 rad)!
    const breeze = isDay ? Math.sin(elapsed * 0.9) * 0.018 : 0;
    const hoverBoost = isDay && doorHovered ? 0.08 : 0;
    const targetOpenAngle = isDay ? 1.18 + hoverBoost + breeze : 0;

    if (backDoorRef.current) {
      backDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        backDoorRef.current.rotation.y,
        -targetOpenAngle,
        speed
      );
    }

    if (frontDoorRef.current) {
      frontDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        frontDoorRef.current.rotation.y,
        targetOpenAngle,
        speed
      );
    }

    const targetBeamColor = isDay ? DAY_BEAM_COLOR : NIGHT_BEAM_COLOR;
    const targetBeamOpacity = isDay ? 0.19 : 0.085;

    [beamMat1Ref.current, beamMat2Ref.current].forEach((mat) => {
      if (!mat) return;
      mat.color.lerp(targetBeamColor, speed);
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetBeamOpacity, speed);
    });

    if (wallLedMatRef.current) {
      wallLedMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        wallLedMatRef.current.emissiveIntensity,
        isDay ? 0.18 : 1.9,
        speed
      );
    }
  });

  const doorTooltip =
    lang === 'ar'
      ? theme === 'day'
        ? 'اضغط لإغلاق باب الشرفة (استوديو الليل)'
        : 'اضغط لفتح باب الشرفة (استوديو النهار)'
      : theme === 'day'
        ? 'Click to close balcony doors (Night Studio)'
        : 'Click to open balcony doors (Day Studio)';

  const leftSlats = Array.from({ length: 7 }, (_, i) => -1.32 + i * 0.085);
  const rightSlats = Array.from({ length: 7 }, (_, i) => 0.82 + i * 0.085);
  const foamCols = [-0.58, -0.19, 0.2, 0.59];
  const foamRows = [1.38, 1.77, 2.16];

  return (
    <group name="studio-room" position={[0, -1.1, 0]}>
      {/* Grand Multi-Zone Loft Architectural Plinth (8.88m wide x 5.68m deep) */}
      <RoundedBox
        args={[8.88, 0.28, 5.68]}
        radius={0.035}
        smoothness={4}
        position={[0, -0.22, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#161f30" roughness={0.78} metalness={0.14} />
      </RoundedBox>

      {/* Architectural concrete sub-slab reveal */}
      <mesh position={[0, -0.085, 0]} receiveShadow>
        <boxGeometry args={[8.68, 0.03, 5.48]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>

      {/* Interior Main Loft Floor (x: -1.9 to +4.32 -> width 6.22m, z: -2.7 to +2.7 -> depth 5.4m) */}
      <mesh position={[1.21, -0.04, 0]} receiveShadow>
        <boxGeometry args={[6.22, 0.08, 5.4]} />
        <meshStandardMaterial
          map={oakPbr.map}
          bumpMap={oakPbr.bumpMap}
          bumpScale={0.012}
          roughnessMap={oakPbr.roughnessMap}
          roughness={0.56}
          metalness={0.04}
        />
      </mesh>

      {/* Baked Static Ambient Occlusion Contact Shadows (frames=1 -> huge GPU win!) */}
      <ContactShadows
        frames={1}
        position={[0.4, 0.003, 0]}
        opacity={theme === 'day' ? 0.36 : 0.5}
        scale={9.2}
        blur={2.1}
        far={2.4}
        resolution={512}
        color="#0f172a"
      />

      {/* Grand Back Wall (x: -1.9 to +4.32 -> width 6.22m, height 3.05m) */}
      <mesh position={[1.21, 1.525, -2.64]} castShadow receiveShadow>
        <boxGeometry args={[6.22, 3.05, 0.16]} />
        <meshStandardMaterial
          color="#faf9f5"
          bumpMap={plasterBump}
          bumpScale={0.004}
          roughness={0.88}
        />
      </mesh>

      {/* Left Balcony Partition Wall (x = -1.9) — stops pointer rays so Balcony behind wall cannot be clicked through the wall! */}
      <group
        onPointerOver={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Back pier (z: -2.70 to -1.70, depth 1.0m) */}
        <mesh position={[-1.9, 1.525, -2.2]} castShadow receiveShadow>
          <boxGeometry args={[0.16, 3.05, 1.0]} />
          <meshStandardMaterial
            color="#faf9f5"
            bumpMap={plasterBump}
            bumpScale={0.004}
            roughness={0.88}
          />
        </mesh>
        {/* 2. Front Lounge Gallery Pier (z: +0.30 to +2.70, depth 2.4m) */}
        <mesh position={[-1.9, 1.525, 1.5]} castShadow receiveShadow>
          <boxGeometry args={[0.16, 3.05, 2.4]} />
          <meshStandardMaterial
            color="#faf9f5"
            bumpMap={plasterBump}
            bumpScale={0.004}
            roughness={0.88}
          />
        </mesh>
        {/* 3. Header above French Balcony Doors (z: -1.70 to +0.30, y: 2.45 to 3.05) */}
        <mesh position={[-1.9, 2.75, -0.7]} castShadow receiveShadow>
          <boxGeometry args={[0.16, 0.6, 2.0]} />
          <meshStandardMaterial
            color="#faf9f5"
            bumpMap={plasterBump}
            bumpScale={0.004}
            roughness={0.88}
          />
        </mesh>
      </group>

      {/* Dark Charcoal Cutaway Wall Caps */}
      <mesh position={[1.21, 3.065, -2.64]}>
        <boxGeometry args={[6.26, 0.035, 0.18]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
      <mesh position={[-1.9, 3.065, 0]}>
        <boxGeometry args={[0.18, 0.035, 5.44]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
      <mesh position={[4.33, 1.525, -2.64]}>
        <boxGeometry args={[0.03, 3.08, 0.18]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
      <mesh position={[-1.9, 1.525, 2.71]}>
        <boxGeometry args={[0.18, 3.08, 0.03]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>

      {/* Architectural Baseboards */}
      <mesh position={[1.24, 0.08, -2.54]} receiveShadow>
        <boxGeometry args={[6.12, 0.16, 0.035]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
      </mesh>
      <mesh position={[-1.8, 0.08, 1.5]} receiveShadow>
        <boxGeometry args={[0.035, 0.16, 2.36]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
      </mesh>

      {/* Control-Room Corner Bass Trap */}
      <group position={[-1.71, 1.54, -2.45]} rotation={[0, Math.PI / 4, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.26, 2.72, 0.14]} />
          <meshStandardMaterial color="#1e2433" roughness={0.95} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => -1.15 + i * 0.21).map((ry, idx) => (
          <mesh key={idx} position={[0, ry, 0.075]} castShadow>
            <boxGeometry args={[0.24, 0.06, 0.03]} />
            <meshStandardMaterial color="#2b3548" roughness={0.92} />
          </mesh>
        ))}
      </group>

      {/* Control-Room Walnut Wood-Slat & 3D Wedge Acoustic Feature Wall */}
      <group name="acoustic-feature-wall" position={[0.04, 0, -0.41]}>
        <mesh position={[0, 1.77, -2.135]} receiveShadow>
          <boxGeometry args={[2.78, 1.34, 0.025]} />
          <meshStandardMaterial color="#111827" roughness={0.96} />
        </mesh>
        <mesh position={[0, 1.1, -2.13]}>
          <boxGeometry args={[2.72, 0.018, 0.02]} />
          <meshStandardMaterial
            ref={wallLedMatRef}
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={0.2}
          />
        </mesh>
        {[...leftSlats, ...rightSlats].map((sx, idx) => (
          <mesh
            key={idx}
            position={[sx, 1.77, -2.105]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.042, 1.28, 0.045]} />
            <meshStandardMaterial
              map={walnutPbr.map}
              bumpMap={walnutPbr.bumpMap}
              bumpScale={0.008}
              roughness={0.5}
            />
          </mesh>
        ))}
        {foamRows.map((fy, rIdx) =>
          foamCols.map((fx, cIdx) => (
            <AcousticWedgeTile
              key={`${rIdx}-${cIdx}`}
              position={[fx, fy, -2.11]}
              vertical={(rIdx + cIdx) % 2 === 1}
            />
          ))
        )}
      </group>

      {/* Interactive Double French Glass Terrace Doors (Click to toggle Day / Night!) */}
      <group
        name="terrace-french-doors"
        onClick={(e) => {
          e.stopPropagation();
          toggleTheme();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setDoorHovered(true);
        }}
        onPointerOut={() => setDoorHovered(false)}
      >
        {/* Steel door frame jambs & threshold */}
        <mesh position={[-1.9, 2.44, -0.7]} castShadow>
          <boxGeometry args={[0.2, 0.06, 2.06]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.75} />
        </mesh>
        <mesh position={[-1.9, 1.22, -1.68]} castShadow>
          <boxGeometry args={[0.2, 2.44, 0.06]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.75} />
        </mesh>
        <mesh position={[-1.9, 1.22, 0.28]} castShadow>
          <boxGeometry args={[0.2, 2.44, 0.06]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.75} />
        </mesh>
        {/* Walnut terrace threshold step */}
        <mesh position={[-1.9, 0.012, -0.7]} receiveShadow>
          <boxGeometry args={[0.24, 0.024, 1.98]} />
          <meshStandardMaterial map={walnutPbr.map} roughness={0.5} />
        </mesh>

        {/* Two Outward-Swinging Full-Height French Glass Terrace Doors */}
        <group ref={backDoorRef} position={[-1.96, 1.22, -1.66]}>
          <FrenchTerraceDoor side="back" />
        </group>
        <group ref={frontDoorRef} position={[-1.96, 1.22, 0.26]}>
          <FrenchTerraceDoor side="front" />
        </group>

        {/* Invisible hitbox over doorway */}
        <mesh position={[-1.9, 1.22, -0.7]}>
          <boxGeometry args={[0.22, 2.38, 1.92]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {doorHovered && (
          <StudioTooltip
            position={[-1.75, 2.66, -0.7]}
            icon={
              theme === 'day' ? (
                <Moon className="h-3.5 w-3.5 text-indigo-300" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              )
            }
            label={doorTooltip}
          />
        )}
      </group>

      {/* Feathered Volumetric Sunlight / Moonlight Rays pouring through the Terrace Doors */}
      <group position={[-0.65, 1.15, -0.58]} rotation={[0, -0.08, 0.76]}>
        <mesh>
          <planeGeometry args={[2.1, 3.1]} />
          <meshBasicMaterial
            ref={beamMat1Ref}
            map={beamTex}
            color="#fff2c6"
            transparent
            opacity={0.19}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh rotation={[0, Math.PI / 2.4, 0]}>
          <planeGeometry args={[1.9, 3.1]} />
          <meshBasicMaterial
            ref={beamMat2Ref}
            map={beamTex}
            color="#fff2c6"
            transparent
            opacity={0.17}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* ZONE 1: Glass-Walled Isolation Vocal Booth (Right Wing) */}
      <VocalBooth />

      {/* ZONE 2: Mixing & Mastering Control Desk (Center-Back Wing) */}
      <DeskSetup />

      {/* ZONE 3: Client Listening Lounge & Gold Vinyl Reviews Gallery (Front-Left Wing) */}
      <ClientLounge />

      {/* ZONE 4: Outdoor Skyline Terrace & Bistro String Lights (Left Rooftop Wing) */}
      <OutdoorTerrace />

      {/* Accent Potted Plants framing the Studio Foyer & Control Zone */}
      <Suspense fallback={null}>
        <GltfProp
          url="/models/pottedPlant.glb"
          position={[-1.38, 0, -2.05]}
          rotation={[0, 0.4, 0]}
          targetHeight={1.06}
        />
        <GltfProp
          url="/models/pottedPlant.glb"
          position={[3.88, 0, 2.15]}
          rotation={[0, -0.6, 0]}
          targetHeight={1.12}
        />
      </Suspense>
    </group>
  );
}
