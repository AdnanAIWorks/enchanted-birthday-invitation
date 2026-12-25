import React, { useEffect, useRef } from "react";
import { useHyperMotion } from "../hyperMotion";
import { scenes } from "../config/invitation";

/**
 * Elegant vertical progress indicator: story + card + details + RSVP.
 * Driven by the HyperMotion scroll pipeline (no scroll-event jank).
 */
const STOPS = [
  ...scenes.map((s) => ({ id: `scene-${s.id}`, label: s.caption })),
  { id: "invitation", label: "Invitation" },
  { id: "details", label: "Details" },
  { id: "rsvp", label: "RSVP" },
];

export const ProgressRail: React.FC = () => {
  const fillRef = useRef<HTMLDivElement | null>(null);
  const dotsRef = useRef<HTMLDivElement[]>([]);

  useHyperMotion((s) => {
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleY(${Math.max(0.02, s.progress)})`;
    }
    const mid = s.rawY + s.vh * 0.5;
    let active = 0;
    STOPS.forEach((stop, i) => {
      const el = document.getElementById(stop.id);
      if (el && el.offsetTop <= mid) active = i;
    });
    dotsRef.current.forEach((dot, i) => {
      if (dot) dot.classList.toggle("active", i === active);
    });
  }, []);

  useEffect(() => {
    // Safety: ensure array length matches stops.
    dotsRef.current = dotsRef.current.slice(0, STOPS.length);
  }, []);

  return (
    <nav className="progress-rail" aria-label="Invitation progress">
      {STOPS.map((stop, i) => (
        <React.Fragment key={stop.id}>
          <div
            ref={(el) => {
              if (el) dotsRef.current[i] = el;
            }}
            className="dot"
            title={stop.label}
          />
          {i < STOPS.length - 1 && null}
        </React.Fragment>
      ))}
      <div className="track" style={{ marginTop: 8 }}>
        <div className="fill" ref={fillRef} style={{ height: "100%", transform: "scaleY(0.02)" }} />
      </div>
    </nav>
  );
};