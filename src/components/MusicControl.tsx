import React, { useEffect, useState } from "react";
import { invitation } from "../config/invitation";
import { musicController, MusicState } from "../audio/musicController";

/**
 * Floating ♪ toggle, wired to the shared music controller. If a play
 * attempt was ever blocked (rare — the opening overlay normally unlocks
 * sound first), the button pulses with a "tap for music" hint so there is
 * never a silent dead end.
 */
export const MusicControl: React.FC = () => {
  const [state, setState] = useState<MusicState>({ playing: false, blocked: false });

  useEffect(() => musicController.subscribe(setState), []);

  const { playing, blocked } = state;

  return (
    <button
      type="button"
      className={`control-btn music-btn ${playing ? "playing" : ""} ${
        blocked && !playing ? "needs-tap" : ""
      }`}
      onClick={() => musicController.toggle()}
      aria-label={
        playing ? "Turn music off" : blocked ? "Tap to start the music" : "Turn music on"
      }
      aria-pressed={playing}
      title={playing ? `Music: ${invitation.music.title} (on)` : "Music off"}
    >
      {playing ? "♪" : blocked ? "♪!" : "♪̶"}
      {blocked && !playing && (
        <span className="music-hint" aria-hidden>
          tap for music
        </span>
      )}
    </button>
  );
};