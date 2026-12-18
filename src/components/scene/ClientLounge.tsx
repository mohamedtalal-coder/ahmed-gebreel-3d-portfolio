import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useStudioStore } from '../../store/useStudioStore';
import { getWovenRugTextures } from '../../utils/proceduralTextures';
import { GltfProp } from './GltfProp';
import { ReviewsPlaque } from './ReviewsPlaque';

function GoldRecordFrame({ position }: { position: [number, number, number] }) {
  const setActiveSection = useStudioStore((s) => s.setActiveSection);

  return (
    <group
      position={position}
      rotation={[0, Math.PI / 2, 0]}
      onClick={(e) => {
        e.stopPropagation();
        setActiveSection('reviews');
      }}
    >
      {/* Sleek black gallery shadowbox frame */}
      <RoundedBox
        args={[0.48, 0.58, 0.04]}
        radius={0.01}
        smoothness={3}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#0f172a" roughness={0.32} metalness={0.7} />
      </RoundedBox>
      {/* Deep charcoal mat board */}
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[0.42, 0.52]} />
        <meshStandardMaterial color="#182030" roughness={0.9} />
      </mesh>
      {/* Gleaming Metallic Gold Vinyl Award Disc */}
      <mesh position={[0, 0.04, 0.025]}>
        <circleGeometry args={[0.155, 32]} />
        <meshStandardMaterial
          color="#eab308"
          roughness={0.18}
          metalness={0.95}
        />
      </mesh>
      {/* Crimson inner record label */}
      <mesh position={[0, 0.04, 0.027]}>
        <circleGeometry args={[0.048, 24]} />
        <meshStandardMaterial color="#991b1b" roughness={0.5} />
      </mesh>
      {/* Mini engraved brass award plate */}
      <mesh position={[0, -0.18, 0.025]}>
        <planeGeometry args={[0.24, 0.055]} />
        <meshStandardMaterial color="#d4a353" roughness={0.25} metalness={0.9} />
      </mesh>
    </group>
  );
}

export function ClientLounge() {
  const theme = useStudioStore((s) => s.theme);
  const floorLampLightRef = useRef<THREE.PointLight>(null);
  const rugPbr = useMemo(() => getWovenRugTextures(), []);

  useFrame((_, delta) => {
    const speed = Math.min(delta * 3.5, 1);
    if (floorLampLightRef.current) {
      floorLampLightRef.current.intensity = THREE.MathUtils.lerp(
        floorLampLightRef.current.intensity,
        theme === 'night' ? 2.1 : 0.05,
        speed
      );
    }
  });

  return (
    <group name="client-listening-lounge">
      {/* Plush Woven Bouclé Lounge Rug */}
      <group position={[0.05, 0, 1.48]}>
        <RoundedBox
          args={[2.95, 0.026, 2.15]}
          radius={0.012}
          smoothness={4}
          position={[0, 0.013, 0]}
          receiveShadow
        >
          <meshStandardMaterial color="#1e293b" roughness={0.96} />
        </RoundedBox>
        <mesh
          position={[0, 0.027, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[2.88, 2.08]} />
          <meshStandardMaterial
            map={rugPbr.map}
            bumpMap={rugPbr.bumpMap}
            bumpScale={0.018}
            roughness={0.94}
          />
        </mesh>
      </group>

      {/* Client Reviews Plaque flanked by Twin Gold Vinyl Record Studio Awards */}
      <ReviewsPlaque position={[-1.79, 1.74, 1.58]} />
      <GoldRecordFrame position={[-1.79, 1.74, 0.88]} />
      <GoldRecordFrame position={[-1.79, 1.74, 2.28]} />

      {/* Warm Standing Lounge Floor Lamp Glow at Night */}
      <pointLight
        ref={floorLampLightRef}
        position={[-1.25, 1.38, 2.28]}
        color="#ffbe6b"
        intensity={0.05}
        distance={4.2}
        decay={2}
      />

      {/* CC0 Designer Lounge Furniture (spaced cleanly with zero overlaps) */}
      <Suspense fallback={null}>
        {/* Plush Indigo Velvet Client Sofa facing into the studio */}
        <GltfProp
          url="/models/loungeDesignSofa.glb"
          position={[-0.15, 0, 2.24]}
          rotation={[0, Math.PI, 0]}
          targetHeight={0.68}
          overrideColor="#27364f"
        />

        {/* Warm Cognac Leather Accent Armchair (generous clearance beside sofa & table) */}
        <GltfProp
          url="/models/loungeDesignChair.glb"
          position={[1.82, 0, 1.32]}
          rotation={[0, -Math.PI / 2 - 0.28, 0]}
          targetHeight={0.66}
          overrideColor="#8f5134"
        />

        {/* Glass & Wood Coffee Table with Script Book Stack (clear legroom from sofa) */}
        <GltfProp
          url="/models/tableCoffeeGlass.glb"
          position={[-0.12, 0, 1.15]}
          rotation={[0, 0, 0]}
          targetHeight={0.36}
        />
        <GltfProp
          url="/models/books.glb"
          position={[-0.06, 0.36, 1.15]}
          rotation={[0, 0.45, 0]}
          targetHeight={0.12}
        />

        {/* Standing Floor Lamp in the Lounge Corner */}
        <GltfProp
          url="/models/lampRoundFloor.glb"
          position={[-1.32, 0, 2.3]}
          rotation={[0, 0.4, 0]}
          targetHeight={1.54}
        />

        {/* Low Open Credenza Bookcase under the Accolades Gallery */}
        <GltfProp
          url="/models/bookcaseOpenLow.glb"
          position={[-1.52, 0, 1.18]}
          rotation={[0, Math.PI / 2, 0]}
          targetHeight={0.76}
        />
        <GltfProp
          url="/models/plantSmall1.glb"
          position={[-1.52, 0.76, 1.18]}
          rotation={[0, 0.9, 0]}
          targetHeight={0.26}
        />
      </Suspense>
    </group>
  );
}
