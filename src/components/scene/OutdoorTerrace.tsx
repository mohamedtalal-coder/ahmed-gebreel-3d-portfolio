import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { Building2 } from 'lucide-react';
import * as THREE from 'three';
import { useStudioStore } from '../../store/useStudioStore';
import { getWalnutWoodTextures } from '../../utils/proceduralTextures';
import { GltfProp } from './GltfProp';
import { StudioTooltip } from './StudioTooltip';

function useCityWindowTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#090e1c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Finer pinpoint skyscraper window grid for realistic horizon scale
    const cols = 18;
    const rows = 44;
    const padX = 6;
    const padY = 6;
    const cellW = (canvas.width - padX * 2) / cols;
    const cellH = (canvas.height - padY * 2) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hash = Math.sin(r * 37.3 + c * 19.7) * 43758.5453;
        const n = hash - Math.floor(hash);
        if (n > 0.52) {
          ctx.fillStyle =
            n > 0.86
              ? '#7dd3fc'
              : n > 0.68
                ? '#fde68a'
                : '#f59e0b';
          ctx.fillRect(
            padX + c * cellW + 2,
            padY + r * cellH + 2,
            Math.max(2, cellW - 4),
            Math.max(2, cellH - 4)
          );
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);
}

const SKYLINE_TOWERS: Array<{
  pos: [number, number, number];
  size: [number, number, number];
}> = [
  { pos: [-22.0, -4.6, -15.0], size: [3.2, 9.5, 3.2] },
  { pos: [-24.5, -3.8, -10.2], size: [3.6, 11.4, 3.4] },
  { pos: [-20.5, -5.2, -5.8], size: [2.9, 8.2, 2.9] },
  { pos: [-25.5, -4.2, -1.2], size: [3.8, 10.6, 3.5] },
  { pos: [-21.8, -4.8, 3.6], size: [3.1, 9.2, 3.1] },
  { pos: [-24.0, -3.9, 8.5], size: [3.5, 11.0, 3.3] },
  { pos: [-20.2, -5.4, 13.2], size: [3.0, 7.8, 3.0] },
  { pos: [-16.5, -4.8, -20.5], size: [3.4, 9.0, 3.2] },
  { pos: [-11.2, -3.9, -23.0], size: [3.8, 10.8, 3.5] },
  { pos: [-5.4, -5.0, -24.2], size: [3.2, 8.6, 3.2] },
  { pos: [0.6, -4.2, -23.5], size: [3.6, 10.2, 3.4] },
  { pos: [6.4, -5.2, -21.8], size: [3.1, 8.2, 3.1] },
];

const DAY_TOWER_COLOR = new THREE.Color('#9ec5eb');
const NIGHT_TOWER_COLOR = new THREE.Color('#0c1428');

export function OutdoorTerrace() {
  const { theme, lang, setActiveSection } = useStudioStore();
  const [hovered, setHovered] = useState(false);

  const stringBulbMatsRef = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const terraceLightRef = useRef<THREE.PointLight>(null);
  const walnutPbr = useMemo(() => getWalnutWoodTextures(), []);
  const cityWinTex = useCityWindowTexture();

  const sharedTowerMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#9ec5eb',
        emissiveMap: cityWinTex,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0,
        roughness: 0.85,
        transparent: true,
        opacity: 0.55,
      }),
    [cityWinTex]
  );

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const sharedTowerRoofMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8ab4de',
        roughness: 0.9,
        transparent: true,
        opacity: 0.55,
      }),
    []
  );

  const towerMaterials = useMemo(
    () => [
      sharedTowerMat,
      sharedTowerMat,
      sharedTowerRoofMat,
      sharedTowerRoofMat,
      sharedTowerMat,
      sharedTowerMat,
    ],
    [sharedTowerMat, sharedTowerRoofMat]
  );

  useEffect(() => {
    return () => {
      cityWinTex.dispose();
      sharedTowerMat.dispose();
      sharedTowerRoofMat.dispose();
    };
  }, [cityWinTex, sharedTowerMat, sharedTowerRoofMat]);

  // 10 draped bistro string-light bulb positions across two pergola cables
  const bulbPositions = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    [-1.1, 1.1].forEach((zCable) => {
      for (let i = 0; i < 5; i++) {
        const t = i / 4; // 0..1 across x: -4.05..-2.05
        const x = -4.05 + t * 2.0;
        const sag = Math.sin(t * Math.PI) * 0.16;
        pts.push([x, 2.74 - sag, zCable]);
      }
    });
    return pts;
  }, []);

  useFrame((_, delta) => {
    const isNight = theme === 'night';
    const speed = Math.min(delta * 3.2, 1);

    if (terraceLightRef.current) {
      terraceLightRef.current.intensity = THREE.MathUtils.lerp(
        terraceLightRef.current.intensity,
        isNight ? 2.6 : 0.05,
        speed
      );
    }

    stringBulbMatsRef.current.forEach((mat) => {
      if (!mat) return;
      mat.emissiveIntensity = THREE.MathUtils.lerp(
        mat.emissiveIntensity,
        isNight ? 2.8 : 0.12,
        speed
      );
    });

    sharedTowerMat.color.lerp(
      isNight ? NIGHT_TOWER_COLOR : DAY_TOWER_COLOR,
      speed
    );
    sharedTowerMat.emissiveIntensity = THREE.MathUtils.lerp(
      sharedTowerMat.emissiveIntensity,
      isNight ? 1.15 : 0.0,
      speed
    );
    sharedTowerMat.opacity = THREE.MathUtils.lerp(
      sharedTowerMat.opacity,
      isNight ? 0.95 : 0.45,
      speed
    );
    sharedTowerRoofMat.color.lerp(
      isNight ? NIGHT_TOWER_COLOR : DAY_TOWER_COLOR,
      speed
    );
    sharedTowerRoofMat.opacity = sharedTowerMat.opacity;
  });

  const terraceLabel =
    lang === 'ar'
      ? 'شرفة الاستوديو · احجز جلسة'
      : 'Skyline Balcony · Book a Session';

  return (
    <group name="outdoor-terrace-and-skyline">
      {/* Rooftop Slatted Redwood/Teak Terrace Deck (x: -4.3 to -1.9, z: -2.7 to +2.7) */}
      <group
        name="terrace-deck"
        onClick={(e) => {
          e.stopPropagation();
          setActiveSection('contact');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <RoundedBox
          args={[2.42, 0.07, 5.4]}
          radius={0.015}
          smoothness={3}
          position={[-3.11, -0.045, 0]}
          receiveShadow
        >
          <meshStandardMaterial
            map={walnutPbr.map}
            bumpMap={walnutPbr.bumpMap}
            bumpScale={0.012}
            color="#b97a52"
            roughness={0.62}
          />
        </RoundedBox>

        {/* Subtle terrace deck slat grooves */}
        {Array.from({ length: 11 }, (_, i) => -4.18 + i * 0.21).map((dx, i) => (
          <mesh key={i} position={[dx, -0.008, 0]} receiveShadow>
            <boxGeometry args={[0.012, 0.004, 5.32]} />
            <meshStandardMaterial color="#3b2314" roughness={0.9} />
          </mesh>
        ))}

        {/* Tempered Glass & Matte-Steel Rooftop Balustrade Railing */}
        {/* Outer left glass railing (x = -4.26) */}
        <mesh position={[-4.26, 0.52, 0]}>
          <boxGeometry args={[0.02, 0.96, 5.32]} />
          <meshPhysicalMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.06}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[-4.26, 1.02, 0]} castShadow>
          <boxGeometry args={[0.055, 0.045, 5.38]} />
          <meshStandardMaterial color="#1e293b" roughness={0.32} metalness={0.85} />
        </mesh>

        {/* Back & front terrace side glass railings */}
        {[-2.66, 2.66].map((rz) => (
          <group key={rz} position={[-3.08, 0, rz]}>
            <mesh position={[0, 0.52, 0]}>
              <boxGeometry args={[2.34, 0.96, 0.02]} />
              <meshPhysicalMaterial
                color="#dbeafe"
                transparent
                opacity={0.22}
                roughness={0.06}
                metalness={0.1}
              />
            </mesh>
            <mesh position={[0, 1.02, 0]} castShadow>
              <boxGeometry args={[2.38, 0.045, 0.055]} />
              <meshStandardMaterial color="#1e293b" roughness={0.32} metalness={0.85} />
            </mesh>
          </group>
        ))}

        {/* Vertical steel railing posts */}
        {[
          [-4.26, -2.66],
          [-4.26, -0.9],
          [-4.26, 0.9],
          [-4.26, 2.66],
          [-1.95, -2.66],
          [-1.95, 2.66],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 0.51, pz]} castShadow>
            <boxGeometry args={[0.05, 1.04, 0.05]} />
            <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.82} />
          </mesh>
        ))}

        {/* Overhead Architectural Steel Pergola Frame + Warm Bistro String Lights */}
        {/* Outer left pergola column & top beam */}
        {[-2.55, 2.55].map((pz) => (
          <mesh key={pz} position={[-4.18, 1.42, pz]} castShadow>
            <boxGeometry args={[0.075, 2.86, 0.075]} />
            <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.8} />
          </mesh>
        ))}
        <mesh position={[-4.18, 2.85, 0]} castShadow>
          <boxGeometry args={[0.08, 0.08, 5.26]} />
          <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.8} />
        </mesh>
        {/* Cross rafters connecting terrace pergola to loft wall */}
        {[-2.4, -1.2, 0, 1.2, 2.4].map((rz) => (
          <mesh key={rz} position={[-3.04, 2.85, rz]} castShadow>
            <boxGeometry args={[2.32, 0.06, 0.055]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.78} />
          </mesh>
        ))}

        {/* Warm Bistro String Light Bulbs glowing cozily at Night */}
        {bulbPositions.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.008, 0.012, 0.03, 8]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.034, 14, 14]} />
              <meshStandardMaterial
                ref={(el) => {
                  stringBulbMatsRef.current[idx] = el;
                }}
                color="#fef3c7"
                emissive="#fbbf24"
                emissiveIntensity={0.12}
                roughness={0.2}
              />
            </mesh>
          </group>
        ))}

        {/* Warm golden terrace evening light pool */}
        <pointLight
          ref={terraceLightRef}
          position={[-3.05, 2.35, 0.1]}
          color="#ffbe6b"
          intensity={0.05}
          distance={6.2}
          decay={2}
        />

        {/* Outdoor Balcony Lounge Seating & Greenery (spaced cleanly clear of open doors & table) */}
        <Suspense fallback={null}>
          <GltfProp
            url="/models/loungeDesignChair.glb"
            position={[-3.52, -0.01, 1.52]}
            rotation={[0, Math.PI * 0.72, 0]}
            targetHeight={0.58}
            overrideColor="#334155"
          />
          <GltfProp
            url="/models/loungeDesignChair.glb"
            position={[-3.52, -0.01, -1.78]}
            rotation={[0, Math.PI * 0.28, 0]}
            targetHeight={0.58}
            overrideColor="#334155"
          />
          <GltfProp
            url="/models/tableCoffeeGlass.glb"
            position={[-3.48, -0.01, -0.12]}
            rotation={[0, Math.PI / 2, 0]}
            targetHeight={0.34}
          />
          <GltfProp
            url="/models/pottedPlant.glb"
            position={[-3.95, -0.01, -2.35]}
            rotation={[0, 0.5, 0]}
            targetHeight={0.96}
          />
          <GltfProp
            url="/models/pottedPlant.glb"
            position={[-3.95, -0.01, 2.35]}
            rotation={[0, -0.7, 0]}
            targetHeight={0.92}
          />
        </Suspense>

        {hovered && (
          <StudioTooltip
            position={[-3.1, 1.45, 0.25]}
            icon={<Building2 className="h-3.5 w-3.5 text-amber-400" />}
            label={terraceLabel}
          />
        )}
      </group>

      {/* Distant Atmospheric City Skyline Silhouette (Solid Dark Roofs + Glowing Side Windows!) */}
      <group name="distant-city-skyline">
        {SKYLINE_TOWERS.map((t, idx) => (
          <mesh key={idx} position={t.pos} material={towerMaterials}>
            <boxGeometry args={t.size} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
