import { registerRoot, Composition } from "remotion";
import {
  BirthdayInvitation,
  REMOTION_COMPOSITION_ID,
  FPS,
  SCENE_SECONDS,
  DISSOLVE_FRAMES,
} from "../src/remotion/BirthdayInvitation";
import { scenes } from "../src/config/invitation";

const durationInFrames =
  scenes.length * SCENE_SECONDS * FPS + 4 * FPS; // 4s closing card

const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id={REMOTION_COMPOSITION_ID}
      component={BirthdayInvitation}
      durationInFrames={durationInFrames}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};

void DISSOLVE_FRAMES;
registerRoot(RemotionRoot);