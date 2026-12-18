import { SkyAndLighting } from './SkyAndLighting';
import { StudioAtmosphere } from './StudioAtmosphere';
import { StudioRoom } from './StudioRoom';

export function StudioScene() {
  return (
    <group name="voiceover-studio-world">
      <SkyAndLighting />
      <StudioRoom />
      <StudioAtmosphere />
    </group>
  );
}
