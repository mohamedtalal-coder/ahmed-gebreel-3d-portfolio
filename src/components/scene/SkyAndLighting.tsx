import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useStudioStore } from '../../store/useStudioStore';
import { useViewportProfile } from '../../hooks/useViewportProfile';
import {
  getMoonSurfaceTextures,
  getSoftRadialHaloTexture,
} from '../../utils/proceduralTextures';

const DAY_ZENITH = new THREE.Color('#7eb8f2');
const DAY_HORIZON = new THREE.Color('#e8f3ff');
const DAY_BOTTOM = new THREE.Color('#f7efe2');

const NIGHT_ZENITH = new THREE.Color('#03050d');
const NIGHT_HORIZON = new THREE.Color('#0d1730');
const NIGHT_BOTTOM = new THREE.Color('#060913');

const DAY_SUN_LIGHT = new THREE.Color('#fff1d4');
const NIGHT_MOON_LIGHT = new THREE.Color('#86aefb');

const DAY_FILL_LIGHT = new THREE.Color('#f8fbff');
const NIGHT_FILL_LIGHT = new THREE.Color('#1a2542');

const DAY_HEMI_SKY = new THREE.Color('#dceeff');
const NIGHT_HEMI_SKY = new THREE.Color('#1a2440');

const DAY_HEMI_GROUND = new THREE.Color('#eadbc8');
const NIGHT_HEMI_GROUND = new THREE.Color('#0b1020');

function FluffyCloud({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.04, 0]}>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshStandardMaterial color="#ffffff" roughness={0.92} />
      </mesh>
      <mesh position={[0.38, -0.05, 0.06]}>
        <sphereGeometry args={[0.33, 20, 20]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.94} />
      </mesh>
      <mesh position={[-0.36, -0.07, -0.04]}>
        <sphereGeometry args={[0.31, 20, 20]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.94} />
      </mesh>
      <mesh position={[0.14, 0.19, -0.06]}>
        <sphereGeometry args={[0.29, 20, 20]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>
      <mesh position={[-0.14, 0.14, 0.08]}>
        <sphereGeometry args={[0.27, 20, 20]} />
        <meshStandardMaterial color="#ffffff" roughness={0.92} />
      </mesh>
    </group>
  );
}

export function SkyAndLighting() {
  const theme = useStudioStore((s) => s.theme);
  const { isMobile } = useViewportProfile();
  const { scene } = useThree();

  const nightProgressRef = useRef(theme === 'night' ? 1 : 0);

  const windowLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const nightCozyLightRef = useRef<THREE.PointLight>(null);

  const sunGroupRef = useRef<THREE.Group>(null);
  const moonGroupRef = useRef<THREE.Group>(null);
  const cloudsGroupRef = useRef<THREE.Group>(null);
  const starsGroupRef = useRef<THREE.Group>(null);

  const moonTextures = useMemo(() => getMoonSurfaceTextures(), []);
  const softHaloTex = useMemo(() => getSoftRadialHaloTexture(), []);

  // Smooth atmospheric gradient sky dome shader
  const skyUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color().copy(DAY_ZENITH) },
      uHorizonColor: { value: new THREE.Color().copy(DAY_HORIZON) },
      uBottomColor: { value: new THREE.Color().copy(DAY_BOTTOM) },
    }),
    []
  );

  const lightTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0.25, -0.82, 0.12);
    return obj;
  }, []);

  useEffect(() => {
    scene.add(lightTarget);
    if (windowLightRef.current) {
      windowLightRef.current.target = lightTarget;
    }
    return () => {
      scene.remove(lightTarget);
    };
  }, [scene, lightTarget]);

  useFrame((state, delta) => {
    const targetNight = theme === 'night' ? 1 : 0;
    const step = Math.min(delta * 2.4, 1);
    nightProgressRef.current = THREE.MathUtils.lerp(
      nightProgressRef.current,
      targetNight,
      step
    );

    const n = nightProgressRef.current; // 0 = day, 1 = night
    const d = 1 - n;
    const elapsed = state.clock.elapsedTime;

    // 1. Update Sky Dome horizon gradient + PBR Environment reflection intensity
    skyUniforms.uTopColor.value.copy(DAY_ZENITH).lerp(NIGHT_ZENITH, n);
    skyUniforms.uHorizonColor.value.copy(DAY_HORIZON).lerp(NIGHT_HORIZON, n);
    skyUniforms.uBottomColor.value.copy(DAY_BOTTOM).lerp(NIGHT_BOTTOM, n);

    scene.environmentIntensity = THREE.MathUtils.lerp(0.65, 0.24, n);

    // 2. Key directional sunlight / moonlight streaming across the Terrace into the Loft
    if (windowLightRef.current) {
      windowLightRef.current.color
        .copy(DAY_SUN_LIGHT)
        .lerp(NIGHT_MOON_LIGHT, n);
      windowLightRef.current.intensity = THREE.MathUtils.lerp(3.25, 1.15, n);
      windowLightRef.current.position.set(
        -9.6,
        THREE.MathUtils.lerp(5.4, 4.8, n),
        THREE.MathUtils.lerp(-1.2, -0.8, n)
      );
    }

    // 3. Soft architectural bounce fill
    if (fillLightRef.current) {
      fillLightRef.current.color
        .copy(DAY_FILL_LIGHT)
        .lerp(NIGHT_FILL_LIGHT, n);
      fillLightRef.current.intensity = THREE.MathUtils.lerp(0.72, 0.18, n);
    }

    // 4. Hemisphere & ambient fill
    if (hemiLightRef.current) {
      hemiLightRef.current.color.copy(DAY_HEMI_SKY).lerp(NIGHT_HEMI_SKY, n);
      hemiLightRef.current.groundColor
        .copy(DAY_HEMI_GROUND)
        .lerp(NIGHT_HEMI_GROUND, n);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.95, 0.28, n);
    }

    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(0.24, 0.08, n);
    }

    // 5. Subtle warm ambient bounce inside the room at night
    if (nightCozyLightRef.current) {
      nightCozyLightRef.current.intensity = n * 0.45;
    }

    // 6. Sun arc beyond the Rooftop Terrace & Skyline
    if (sunGroupRef.current) {
      const sunAngle = n * (Math.PI * 0.65);
      sunGroupRef.current.position.set(
        -8.6,
        1.95 * Math.cos(sunAngle) + 0.05 + Math.sin(elapsed * 0.9) * 0.04,
        -2.2 + Math.sin(sunAngle) * 1.6
      );
      const sunScale = Math.max(0.001, THREE.MathUtils.smoothstep(d, 0.15, 0.85));
      sunGroupRef.current.scale.setScalar(sunScale);
      sunGroupRef.current.visible = sunScale > 0.01;
    }

    // 7. Moon arc beyond the Rooftop Terrace & Skyline
    if (moonGroupRef.current) {
      const moonAngle = d * (Math.PI * 0.65);
      moonGroupRef.current.position.set(
        -8.6,
        1.95 * Math.cos(moonAngle) + 0.05 + Math.sin(elapsed * 0.7) * 0.04,
        -2.2 - Math.sin(moonAngle) * 1.6
      );
      const moonScale = Math.max(0.001, THREE.MathUtils.smoothstep(n, 0.15, 0.85));
      moonGroupRef.current.scale.setScalar(moonScale);
      moonGroupRef.current.visible = moonScale > 0.01;
      moonGroupRef.current.rotation.y = 0.6 + elapsed * 0.05;
    }

    // 8. Daytime clouds
    if (cloudsGroupRef.current) {
      const cloudScale = Math.max(0.001, THREE.MathUtils.smoothstep(d, 0.2, 0.8));
      cloudsGroupRef.current.scale.setScalar(cloudScale);
      cloudsGroupRef.current.visible = cloudScale > 0.01;
      cloudsGroupRef.current.position.z = Math.sin(elapsed * 0.22) * 0.32;
    }

    // 9. Night 3D Starfield
    if (starsGroupRef.current) {
      const starScale = Math.max(0.001, THREE.MathUtils.smoothstep(n, 0.25, 0.9));
      starsGroupRef.current.scale.setScalar(starScale);
      starsGroupRef.current.visible = starScale > 0.01;
      starsGroupRef.current.rotation.y = elapsed * 0.012;
    }
  });

  return (
    <group name="sky-and-lighting">
      {/* Offline GPU-Generated Studio HDRI Environment for realistic metal, wood & glass reflections */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#1e293b']} />
        {/* Window-side daylight softbox */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fff4e0"
          scale={[8, 5, 1]}
          position={[-8, 3, 0]}
          target={[0, 0, 0]}
        />
        {/* Overhead ceiling softbox */}
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#e0f2fe"
          scale={[10, 10, 1]}
          position={[0, 8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Subtle warm front-right rim reflection */}
        <Lightformer
          form="circle"
          intensity={1.1}
          color="#fde68a"
          scale={5}
          position={[6, 2, 6]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Smooth Atmospheric Horizon Sky Dome */}
      <mesh scale={75}>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyUniforms}
          vertexShader={`
            varying vec3 vWorldPos;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `}
          fragmentShader={`
            uniform vec3 uTopColor;
            uniform vec3 uHorizonColor;
            uniform vec3 uBottomColor;
            varying vec3 vWorldPos;
            void main() {
              float h = normalize(vWorldPos).y;
              vec3 col = mix(uHorizonColor, uTopColor, smoothstep(0.0, 0.58, max(h, 0.0)));
              col = mix(col, uBottomColor, smoothstep(0.0, 0.45, max(-h, 0.0)));
              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>

      {/* Core Studio Lights */}
      <ambientLight ref={ambientLightRef} intensity={0.24} />
      <hemisphereLight ref={hemiLightRef} args={['#dceeff', '#eadbc8', 0.95]} />

      {/* Main Window Sunlight / Moonlight — covers full Multi-Zone Loft & Terrace */}
      <directionalLight
        ref={windowLightRef}
        position={[-9.6, 5.4, -1.2]}
        intensity={3.25}
        castShadow
        shadow-mapSize={isMobile ? [1024, 1024] : [2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-camera-left={-8.5}
        shadow-camera-right={8.5}
        shadow-camera-top={8.5}
        shadow-camera-bottom={-8.5}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
      />

      {/* Gentle interior fill */}
      <directionalLight
        ref={fillLightRef}
        position={[5, 4.2, 6]}
        intensity={0.72}
      />

      {/* Subtle warm night bounce */}
      <pointLight
        ref={nightCozyLightRef}
        position={[0.1, 0.2, -1.1]}
        color="#ffae52"
        intensity={0}
        distance={5.5}
        decay={2}
      />

      {/* Glowing Sun with Smooth Radial Corona Sprite (No hard circle border!) */}
      <group ref={sunGroupRef} position={[-4.9, 1.55, -1.0]}>
        <mesh>
          <sphereGeometry args={[0.52, 32, 32]} />
          <meshBasicMaterial color="#fffbeb" />
        </mesh>
        <sprite scale={[3.4, 3.4, 1]}>
          <spriteMaterial
            map={softHaloTex}
            color="#fde047"
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* Realistic Textured Lunar Maria Moon with Soft Corona Sprite */}
      <group ref={moonGroupRef} position={[-4.9, -2.5, -1.0]} visible={false}>
        <mesh>
          <sphereGeometry args={[0.52, 36, 36]} />
          <meshStandardMaterial
            map={moonTextures.map}
            bumpMap={moonTextures.bumpMap}
            bumpScale={0.015}
            emissiveMap={moonTextures.map}
            emissive="#cbd5e1"
            emissiveIntensity={0.72}
            roughness={0.88}
          />
        </mesh>
        <sprite scale={[2.9, 2.9, 1]}>
          <spriteMaterial
            map={softHaloTex}
            color="#93c5fd"
            transparent
            opacity={0.48}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* Fluffy Daytime Clouds */}
      <group ref={cloudsGroupRef}>
        <FluffyCloud position={[-8.4, 1.35, 1.9]} scale={0.95} />
        <FluffyCloud position={[-7.2, 2.35, -4.4]} scale={0.85} />
        <FluffyCloud position={[-3.2, 2.55, -6.2]} scale={0.9} />
      </group>

      {/* Deep Space 3D Starfield (Night) */}
      <group ref={starsGroupRef} visible={false}>
        <Stars
          radius={26}
          depth={22}
          count={isMobile ? 1100 : 2600}
          factor={3.3}
          saturation={0.25}
          fade
          speed={1.1}
        />
      </group>
    </group>
  );
}
