import React from "react";

/**
 * Floating magical decorations rendered as 2.5D parallax layers.
 * Each layer receives a `data-depth` factor; the HyperMotion pipeline in
 * Story.tsx translates layers against scroll for depth separation.
 */

interface BalloonSpec { left: string; delay: string; hue: string; size: number; depth: number }

const BALLOONS: BalloonSpec[] = [
  { left: "6%", delay: "0s", hue: "#f4b8d0", size: 44, depth: 0.5 },
  { left: "22%", delay: "1.2s", hue: "#a8d4ee", size: 34, depth: 0.35 },
  { left: "78%", delay: "0.6s", hue: "#cdb8ec", size: 40, depth: 0.55 },
  { left: "90%", delay: "1.8s", hue: "#f0d9a8", size: 30, depth: 0.3 },
];

const BALLOON_SVG = (hue: string) => (
  <svg width="100%" height="100%" viewBox="0 0 44 64" fill="none">
    <ellipse cx="22" cy="22" rx="17" ry="21" fill={hue} />
    <ellipse cx="15" cy="14" rx="5" ry="8" fill="rgba(255,255,255,0.45)" />
    <path d="M19 42 L22 48 L25 42 Z" fill={hue} />
    <path d="M22 48 C 20 54, 25 57, 22 63" stroke="rgba(122,92,80,0.5)" strokeWidth="1" />
  </svg>
);

export const BalloonLayer: React.FC = () => (
  <div className="fx-layer" data-depth="0.35">
    {BALLOONS.map((b, i) => (
      <div
        key={i}
        className="fx fx-balloon"
        style={{
          left: b.left,
          top: `${8 + (i % 3) * 12}%`,
          width: b.size,
          height: (b.size * 64) / 44,
          animationDelay: b.delay,
        }}
      >
        {BALLOON_SVG(b.hue)}
      </div>
    ))}
  </div>
);

export const ButterflyLayer: React.FC = () => {
  const spots = [
    { left: "12%", top: "30%", size: 26, delay: "0s" },
    { left: "85%", top: "22%", size: 20, delay: "2.2s" },
    { left: "70%", top: "55%", size: 24, delay: "1.1s" },
    { left: "28%", top: "62%", size: 18, delay: "3.4s" },
  ];
  return (
    <div className="fx-layer" data-depth="0.6">
      {spots.map((s, i) => (
        <div
          key={i}
          className="fx fx-butterfly"
          style={{ left: s.left, top: s.top, fontSize: s.size, animationDelay: s.delay }}
          aria-hidden
        >
          🦋
        </div>
      ))}
    </div>
  );
};

export const BubbleLayer: React.FC = () => {
  const bubbles = Array.from({ length: 10 }, (_, i) => ({
    left: `${(i * 37 + 9) % 92}%`,
    size: 10 + ((i * 13) % 22),
    delay: `${(i * 0.9) % 9}s`,
    duration: `${7 + ((i * 3) % 5)}s`,
  }));
  return (
    <div className="fx-layer" data-depth="0.25">
      {bubbles.map((b, i) => (
        <div
          key={i}
          className="fx fx-bubble"
          style={{
            left: b.left,
            bottom: "-8%",
            width: b.size,
            height: b.size,
            animationDelay: b.delay,
            animationDuration: b.duration,
          }}
        />
      ))}
    </div>
  );
};

export const SparkleLayer: React.FC = () => {
  const sparkles = Array.from({ length: 14 }, (_, i) => ({
    left: `${(i * 53 + 5) % 95}%`,
    top: `${(i * 31 + 11) % 88}%`,
    size: 8 + ((i * 7) % 10),
    delay: `${(i * 0.55) % 3}s`,
  }));
  return (
    <div className="fx-layer" data-depth="0.8">
      {sparkles.map((s, i) => (
        <div
          key={i}
          className="fx fx-sparkle"
          style={{ left: s.left, top: s.top, fontSize: s.size, animationDelay: s.delay }}
          aria-hidden
        >
          ✦
        </div>
      ))}
    </div>
  );
};

export const PetalLayer: React.FC = () => {
  const petals = Array.from({ length: 8 }, (_, i) => ({
    left: `${(i * 41 + 13) % 93}%`,
    size: 12 + ((i * 5) % 8),
    delay: `${(i * 1.4) % 11}s`,
    duration: `${9 + ((i * 2) % 4)}s`,
  }));
  return (
    <div className="fx-layer" data-depth="0.45">
      {petals.map((p, i) => (
        <div
          key={i}
          className="fx fx-petal"
          style={{
            left: p.left,
            top: "-6%",
            fontSize: p.size,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
          aria-hidden
        >
          ❀
        </div>
      ))}
    </div>
  );
};