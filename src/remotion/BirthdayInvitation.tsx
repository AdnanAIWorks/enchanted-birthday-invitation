/**
 * Remotion composition — the cinematic sequence layer.
 *
 * The live invitation plays each Google Flow scene as a scroll-driven
 * cinematic sequence (see src/scenes). This Remotion composition renders the
 * SAME sequence as a timed film: scene order, per-scene duration, cinematic
 * cross-dissolves, and animated captions on a 9:16 canvas. It is used for:
 *   - `npm run remotion:studio`  (preview / timing design)
 *   - `npm run remotion:render`  (export the sequence as a shareable video)
 * and the shared sequence data below is the single source of truth for both.
 */
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  Audio,
  staticFile,
} from "remotion";
import { scenes, invitation, SceneConfig } from "../config/invitation";

export const FPS = 30;
/** Each 8s Flow clip is featured for 8s, dissolving over the next scene. */
export const SCENE_SECONDS = 8;
export const DISSOLVE_FRAMES = Math.round(SCENE_SECONDS * 0.35 * FPS);

export const REMOTION_COMPOSITION_ID = "BirthdayInvitation";

const Caption: React.FC<{ text: string; delay?: number }> = ({ text, delay = 20 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [delay, delay + fps * 0.6], [0, 1], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });
  const y = interpolate(frame, [delay, delay + fps * 0.8], [30, 0], {
    extrapolateRight: "clamp",
    extrapolateLeft: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        bottom: "12%",
        left: 0,
        right: 0,
        textAlign: "center",
        opacity,
        transform: `translateY(${y}px)`,
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: 44,
        color: "#fff8ef",
        textShadow: "0 2px 24px rgba(90,60,40,0.55)",
        padding: "0 40px",
      }}
    >
      {text}
    </div>
  );
};

export const BirthdayInvitation: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1218" }}>
      {scenes.map((scene: SceneConfig, i: number) => {
        const from = i * SCENE_SECONDS * FPS;
        const durIn = SCENE_SECONDS * FPS;
        return (
          <Sequence key={scene.id} from={from} durationInFrames={durIn} layout="none">
            <AbsoluteFill>
              <SceneVideo scene={scene.src} />
              <Caption text={scene.caption} />
              {/* Cinematic cross-dissolve into next scene */}
              <AbsoluteFill
                style={{
                  opacity: interpolate(
                    frame - from,
                    [durIn - DISSOLVE_FRAMES, durIn],
                    [0, 1],
                    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                  ),
                  pointerEvents: "none",
                }}
              >
                {i < scenes.length - 1 && <SceneVideo scene={scenes[i + 1].src} still />}
              </AbsoluteFill>
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {/* Closing title card */}
      <Sequence
        from={scenes.length * SCENE_SECONDS * FPS}
        layout="none"
        durationInFrames={Math.max(0, durationInFrames - scenes.length * SCENE_SECONDS * FPS)}
      >
        <AbsoluteFill
          style={{
            background: "linear-gradient(160deg,#fdf6ec 0%,#f8e8ee 55%,#e8f0f6 100%)",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
          }}
        >
          <div style={{ fontFamily: "'Great Vibes', cursive", fontSize: 84, color: "#b08d4f" }}>
            You're Invited!
          </div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 52, color: "#7a5c50", marginTop: 24 }}>
            {invitation.childName} · {invitation.age}
          </div>
        </AbsoluteFill>
      </Sequence>
      <Audio src={staticFile(invitation.music.src)} volume={0.5} />
    </AbsoluteFill>
  );
};

/** Video element inside Remotion — `still` shows the poster frame instead. */
const SceneVideo: React.FC<{ scene: string; still?: boolean }> = ({ scene, still }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const poster = scene.replace("/videos/", "/posters/").replace(".mp4", ".jpg");
  if (still) {
    return (
      <AbsoluteFill>
        <Img src={staticFile(poster)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <video
        src={staticFile(scene)}
        muted
        playsInline
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        data-frame={frame}
      />
    </AbsoluteFill>
  );
};