import React, { useEffect, useState } from "react";
import { invitation } from "../config/invitation";
import { musicController } from "../audio/musicController";

/**
 * "Tap to open" overlay — the premium digital-invitation standard and the
 * most reliable music unlock in existence: the tap handler IS a user
 * gesture, so both Android Chrome and iOS Safari allow audio to start.
 *
 * Two buttons, zero ambiguity:
 *   • "Open with music"  → starts the waltz, then enters
 *   • "Enter quietly"    → enters with music off (♪ button still works)
 */
export const OpeningOverlay: React.FC = () => {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // Lock page scroll behind the overlay.
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const enter = (withMusic: boolean) => {
    // Dismiss the overlay SYNCHRONOUSLY: never await the audio element.
    // On mobile a pending play() can stall while the video payload floods
    // the network, which used to leave visitors staring at a frozen screen.
    // The controller handles blocked/dropped first attempts itself: it
    // waits for loadeddata and retries on the visitor's next tap.
    setLeaving(true);
    document.body.style.overflow = "";
    if (withMusic) musicController.start();
    window.setTimeout(() => setGone(true), 950);
  };

  if (gone) return null;

  return (
    <div className={`opening-overlay ${leaving ? "leaving" : ""}`} role="dialog" aria-label="Open the invitation">
      <div className="opening-inner">
        <div className="opening-bear" aria-hidden>
          🧸
        </div>
        <div className="opening-script">You're Invited!</div>
        <div className="opening-name">{invitation.childName}</div>
        <div className="opening-sub">{invitation.age}th Birthday Celebration</div>

        <div className="opening-buttons">
          <button
            type="button"
            className="opening-btn primary"
            onClick={() => enter(true)}
          >
            ✨ Open with music
          </button>
          <button
            type="button"
            className="opening-btn"
            onClick={() => enter(false)}
          >
            Enter quietly
          </button>
        </div>
      </div>
    </div>
  );
};