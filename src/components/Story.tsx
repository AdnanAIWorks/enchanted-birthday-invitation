import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { scenes } from "../config/invitation";
import { useHyperMotion } from "../hyperMotion";
import {
  BalloonLayer,
  ButterflyLayer,
  BubbleLayer,
  SparkleLayer,
  PetalLayer,
} from "./Decorations";

/**
 * The cinematic story spine.
 *
 * A sticky 100dvh stage holds all five Google Flow clips layered together.
 * Scroll position — published by the HyperMotion engine — drives:
 *   • which clip is visible (cross-dissolve windows between scenes)
 *   • cinematic zoom (Ken Burns scale per scene) and depth drift
 *   • 2.5D parallax on every decoration layer
 *   • caption entry/exit locked to each scene's exact window
 * GSAP owns entrance choreography; HyperMotion supplies the smoothed scroll
 * state that drives every per-frame value (opacity, zoom, parallax).
 */
export const Story: React.FC = () => {
  const storyRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const posRef = useRef(0);

  const sceneCount = scenes.length;

  // Scroll length: one viewport of scroll per scene transition.
  const storyHeight = `${sceneCount * 100 + 40}vh`;

  // ── GSAP ScrollTrigger: entrance choreography for the story shell ──
  // (Per-scene caption timing is driven by the HyperMotion pipeline below,
  // which guarantees captions stay locked to the exact scene window.)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".scroll-hint",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 1.1, delay: 0.6, ease: "power2.out" }
      );
    }, storyRef);
    return () => ctx.revert();
  }, []);

  // ── HyperMotion: video switching, zoom, parallax, dissolve veil ──
  useHyperMotion((s) => {
    const sceneLen = s.vh; // one viewport of scroll per scene
    const pos = s.rawY / sceneLen; // continuous scene index
    posRef.current = pos;

    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      if (!video.isConnected) return;

      // Visibility window: scene i is active while pos ∈ [i-0.5, i+0.5].
      // Full opacity in the middle, dissolving over the outer 20%.
      const d = pos - i;
      const opacity = Math.abs(d) < 0.5 ? Math.min(1, (0.5 - Math.abs(d)) * 5) : 0;

      // Cinematic zoom: slow push-in during each scene (Ken Burns).
      const zoom = 1.06 + Math.min(1, Math.max(0, d + 0.5)) * 0.07;
      // Depth drift: scene slides gently upward as it exits.
      const drift = -d * 4; // vh-ish percentage
      video.style.opacity = String(opacity);
      video.style.transform = `scale(${zoom}) translateY(${drift}%) translateZ(0)`;

      // Play/pause management: only decode the scenes near the viewport.
      const near = Math.abs(d) < 1.1;
      if (near && video.paused && opacity > 0) {
        void video.play().catch(() => {});
      } else if (!near && !video.paused) {
        video.pause();
      }
      // Keep each clip looping within its 8s.
      if (near && video.currentTime > 7.8) {
        video.currentTime = 0;
      }
      // Cold-start repair: if a clip is meant to be visible but still has no
      // decoded frame (mobile cold cache), force a fresh load + play. The
      // retry counter stops this from spinning forever on a real failure.
      if (opacity > 0.01) {
        const frameOk =
          video.readyState >= 2 ||
          (video.videoWidth > 0 && !video.paused);
        if (!frameOk && !video.dataset.retryAt) {
          const retries = Number(video.dataset.retries || 0);
          if (retries < 4) {
            video.dataset.retries = String(retries + 1);
            video.dataset.retryAt = String(performance.now());
            video.load();
            void video.play().catch(() => {});
          } else if (!video.dataset.warned) {
            video.dataset.warned = "1";
            console.warn(`[story] scene video failed to start: ${video.currentSrc}`);
          }
        }
      }
    });

    // Lazy prefetch: clips only ever need to be near the viewport. Start
    // buffering the scene being entered while the current one is active,
    // but NEVER more than one ahead — five simultaneous downloads used to
    // starve scene 1's stream and make the first visit lag badly.
    videoRefs.current.forEach((video, i) => {
      if (!video || i === 0) return;
      const wantFull = Math.abs(pos - i) < 1.6 && pos < scenes.length - 0.5;
      const alreadyBuffering = video.preload === "auto";
      if (wantFull && !alreadyBuffering) {
        video.preload = "auto";
      } else if (!wantFull && alreadyBuffering) {
        video.preload = "metadata";
      }
    });

    // Cross-dissolve veil peaks exactly between two scenes.
    if (veilRef.current) {
      const frac = pos - Math.floor(pos) - 0.5; // 0 at scene center
      const veil = Math.max(0, 1 - Math.abs(frac) * 6) * 0.85;
      veilRef.current.style.opacity = String(veil);
    }

    // Caption entry/exit: only the active scene's words are shown, each
    // window matched exactly to its video (no stacked captions).
    captionRefs.current.forEach((cap, i) => {
      if (!cap) return;
      const d = pos - i;
      const inWindow = Math.abs(d) < 0.42;
      const words = cap.querySelectorAll<HTMLElement>(".word");
      const local = Math.min(1, Math.max(0, (d + 0.42) / 0.14)); // entry 0..1
      const localOut = Math.min(1, Math.max(0, (0.42 - d) / 0.14)); // exit
      cap.style.opacity = String(inWindow ? Math.min(local, localOut) : 0);
      words.forEach((w, wi) => {
        const p = Math.min(1, Math.max(0, local * 1.4 - wi * 0.12));
        w.style.opacity = String(p);
        w.style.transform = `translateY(${(1 - p) * 26}px)`;
      });
    });

    // Scroll hint fades out once the story begins.
    if (hintRef.current) {
      const hint = Math.max(0, 1 - pos * 2.2);
      hintRef.current.style.opacity = String(hint);
    }

    // 2.5D parallax on decoration layers.
    layerRefs.current.forEach((layer) => {
      if (!layer) return;
      const depth = Number(layer.dataset.depth || 0.4);
      const shift = -s.y * depth * 0.06;
      const sway = Math.sin(s.time * 0.5) * depth * 6;
      layer.style.transform = `translate3d(${sway}px, ${shift}px, 0)`;
    });
  }, []);

  // ── Visibility recovery ──
  // Some mobile browsers hand muted videos a paused element on a cold first
  // visit, and the rAF loop can be starved while the page idles behind the
  // overlay. Re-probe on visibility change, page show (bfcache), and a few
  // early timers after mount so the opening scene always plays.
  useEffect(() => {
    const probe = () => {
      videoRefs.current.forEach((video, i) => {
        if (!video) return;
        const opacity = Number(video.style.opacity || 0);
        const shouldPlay = opacity > 0.01 && Math.abs(posRef.current - i) < 1.1;
        if (shouldPlay && video.paused && video.readyState >= 2) {
          void video.play().catch(() => {});
        }
      });
    };
    const onVis = () => {
      if (document.visibilityState === "visible") probe();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pageshow", probe);
    const t1 = window.setTimeout(probe, 1200);
    const t2 = window.setTimeout(probe, 3000);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pageshow", probe);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const setVideoRef = (i: number) => (el: HTMLVideoElement | null) => {
    videoRefs.current[i] = el;
  };
  const setCaptionRef = (i: number) => (el: HTMLDivElement | null) => {
    captionRefs.current[i] = el;
  };
  const setLayerRef = (i: number) => (el: HTMLDivElement | null) => {
    if (el) layerRefs.current[i] = el;
  };

  const headlines = useMemo(
    () =>
      scenes.map((sc) => ({
        ...sc,
        words: sc.headline.split(" ").filter(Boolean),
      })),
    []
  );

  return (
    <div className="story" ref={storyRef} style={{ height: storyHeight }} id="story">
      <div className="stage" ref={stageRef}>
        {/* Videos — all mounted, opacity/transform driven by scroll */}
        {headlines.map((sc, i) => (
          <video
            key={sc.id}
            ref={setVideoRef(i)}
            className="scene-video"
            src={sc.src}
            poster={sc.poster}
            muted
            loop
            playsInline
            // Faststart clips, ~1.5-2MB each. Only scene 1 eager-loads; the
            // scroll loop promotes the next scene to preload="auto" as the
            // visitor approaches it, so a cold phone downloads ONE clip
            // instead of fighting five at once (that caused first-visit lag).
            preload={i === 0 ? "auto" : "metadata"}
            style={{ opacity: i === 0 ? 1 : 0, zIndex: 1 + i }}
            aria-label={sc.caption}
          />
        ))}

        {/* Cross-dissolve veil */}
        <div className="dissolve-veil" ref={veilRef} />

        {/* 2.5D parallax decoration layers */}
        <div ref={setLayerRef(0)}><BalloonLayer /></div>
        <div ref={setLayerRef(1)}><ButterflyLayer /></div>
        <div ref={setLayerRef(2)}><BubbleLayer /></div>
        <div ref={setLayerRef(3)}><SparkleLayer /></div>
        <div ref={setLayerRef(4)}><PetalLayer /></div>

        {/* Animated typography per scene */}
        {headlines.map((sc, i) => (
          <div className="scene-caption" key={sc.id} ref={setCaptionRef(i)}>
            <div className="headline">
              {sc.words.map((w, wi) => (
                <span className="word" key={wi}>
                  {w}
                  {wi < sc.words.length - 1 ? "\u00A0" : ""}
                </span>
              ))}
            </div>
          </div>
        ))}

        {/* Scroll hint on the opening scene */}
        <div className="scroll-hint" ref={hintRef} aria-hidden>
          <div className="mouse" />
          <span>scroll into the story</span>
        </div>
      </div>
    </div>
  );
};