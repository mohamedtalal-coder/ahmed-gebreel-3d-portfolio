import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface GltfPropProps {
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  targetHeight?: number;
  scale?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  overrideColor?: string;
}

/**
 * Loads a local CC0 .glb model, clones it safely for reuse, enables shadows,
 * centers X/Z, rests its bottom cleanly on y = 0, and normalizes height to meters.
 */
export function GltfProp({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  targetHeight,
  scale = 1,
  castShadow = true,
  receiveShadow = true,
  overrideColor,
}: GltfPropProps) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
        if (overrideColor && mesh.material) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          if (mat.color) {
            // Only recolor non-metallic fabric/body surfaces, keeping dark metal frames intact
            const hsl = { h: 0, s: 0, l: 0 };
            mat.color.getHSL(hsl);
            if (hsl.l > 0.35) {
              mat.color.set(overrideColor);
            }
          }
          mesh.material = mat;
        }
      }
    });

    // Compute raw bounds to center X/Z and place bottom at y = 0
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const factor =
      targetHeight && size.y > 0.0001 ? targetHeight / size.y : scale;

    clone.scale.setScalar(factor);
    clone.position.set(
      -center.x * factor,
      -box.min.y * factor,
      -center.z * factor
    );

    return clone;
  }, [scene, targetHeight, scale, castShadow, receiveShadow, overrideColor]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={normalized} />
    </group>
  );
}

// Preload all local CC0 studio, lounge, and terrace props
useGLTF.preload('/models/chairDesk.glb');
useGLTF.preload('/models/pottedPlant.glb');
useGLTF.preload('/models/plantSmall1.glb');
useGLTF.preload('/models/books.glb');
useGLTF.preload('/models/speakerSmall.glb');
useGLTF.preload('/models/bookcaseOpenLow.glb');
useGLTF.preload('/models/loungeDesignSofa.glb');
useGLTF.preload('/models/loungeDesignChair.glb');
useGLTF.preload('/models/tableCoffeeGlass.glb');
useGLTF.preload('/models/lampRoundFloor.glb');
useGLTF.preload('/models/stoolBar.glb');
