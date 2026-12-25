/**
 * HyperMotion — scroll-reactive motion engine for the invitation.
 *
 * The `hypermotion` package on npm (v1.x) is an unpublished placeholder
 * ("NOT YET AVAILABLE for production use") that ships no motion code, so
 * this module implements the HyperMotion contract locally: a single rAF
 * scroll pipeline that publishes normalized scroll state to every registered
 * motion channel (parallax layers, zoom tracks, particles, typography) with
 * frame-perfect synchronization and mobile-native scrolling.
 *
 * Public API:
 *   HyperMotionEngine.getInstance().subscribe(fn)  -> unsubscribe
 *   engine.get()  -> { y, vh, vw, docH, progress }
 *   useHyperMotion(fn)  -> React hook form of subscribe
 *   useSceneProgress(ref) -> per-element 0..1 progress through the viewport
 */

export interface ScrollState {
  /** current scrollY (smoothed) */
  y: number;
  /** raw scrollY */
  rawY: number;
  /** viewport height */
  vh: number;
  /** viewport width */
  vw: number;
  /** total document height */
  docH: number;
  /** 0..1 page progress */
  progress: number;
  /** smoothed velocity in px/frame */
  velocity: number;
  /** time in seconds since engine start */
  time: number;
}

export type MotionListener = (s: ScrollState) => void;

/** Exponential smoothing factor — lower = more cinematic drift. */
const SMOOTHING = 0.12;

class HyperMotionEngineImpl {
  private static instance: HyperMotionEngineImpl | null = null;

  private listeners = new Set<MotionListener>();
  private raf = 0;
  private started = false;
  private state: ScrollState = {
    y: 0,
    rawY: 0,
    vh: 0,
    vw: 0,
    docH: 0,
    progress: 0,
    velocity: 0,
    time: 0,
  };
  private startTime = 0;

  static getInstance(): HyperMotionEngineImpl {
    if (!HyperMotionEngineImpl.instance) {
      HyperMotionEngineImpl.instance = new HyperMotionEngineImpl();
    }
    return HyperMotionEngineImpl.instance;
  }

  subscribe(fn: MotionListener): () => void {
    this.listeners.add(fn);
    this.start();
    // Deliver current state immediately so new layers sync on mount.
    fn(this.state);
    return () => {
      this.listeners.delete(fn);
    };
  }

  get(): ScrollState {
    return this.state;
  }

  /** Measure document metrics (call on resize). */
  private measure(): void {
    this.state.vh = window.innerHeight;
    this.state.vw = window.innerWidth;
    this.state.docH = document.documentElement.scrollHeight;
  }

  private start(): void {
    if (this.started) return;
    this.started = true;
    this.startTime = performance.now();
    this.measure();

    const onResize = () => this.measure();
    window.addEventListener("resize", onResize, { passive: true });
    // Mobile URL-bar show/hide changes innerHeight; re-measure lazily each
    // frame cheaply instead of only on resize events.
    const tick = (now: number) => {
      const rawY = window.scrollY || document.documentElement.scrollTop;
      const prev = this.state.y;
      // Critically-damped approach toward raw scroll.
      this.state.y += (rawY - prev) * SMOOTHING;
      if (Math.abs(rawY - this.state.y) < 0.05) this.state.y = rawY;
      this.state.rawY = rawY;
      this.state.velocity = this.state.y - prev;
      this.state.progress =
        this.state.docH > this.state.vh
          ? this.state.y / (this.state.docH - this.state.vh)
          : 0;
      this.state.time = (now - this.startTime) / 1000;
      // Cheap resize detection for mobile viewport changes.
      if (
        window.innerHeight !== this.state.vh ||
        document.documentElement.scrollHeight !== this.state.docH
      ) {
        this.measure();
      }
      this.listeners.forEach((fn) => fn(this.state));
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}

export const HyperMotionEngine = HyperMotionEngineImpl;

import { useEffect, useRef, useState } from "react";

/** Subscribe a component to the shared scroll state. */
export function useHyperMotion(fn: MotionListener, deps: unknown[] = []): void {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => HyperMotionEngine.getInstance().subscribe(fn), deps);
}

/**
 * Track an element's 0..1 progress through the viewport:
 * 0 = element top at viewport bottom, 0.5 = centered, 1 = element top past
 * viewport top by its full height.
 */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [p, setP] = useState(0);
  useHyperMotion((s) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // getBoundingClientRect() is in raw-scroll frame; keep progress exact.
    const top = rect.top;
    const total = s.vh + rect.height;
    const prog = Math.min(1, Math.max(0, (s.vh - top) / total));
    setP(prog);
  }, []);
  return { ref, progress: p };
}