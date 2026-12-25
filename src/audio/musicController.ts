import { invitation } from "../config/invitation";

/**
 * Shared music controller — one audio element for the whole app, so the
 * opening overlay's tap and the floating ♪ button drive the same track.
 *
 * Mobile playback strategy (Android Chrome + iOS Safari):
 *   • The ONLY reliable way to start sound is inside a real user-gesture
 *     handler. The opening overlay's button is exactly that, on every
 *     browser, so start() is invoked synchronously from that click.
 *   • The audio element lives in the real DOM (not `new Audio()`), because
 *     some Android Chrome builds silently fail to play detached elements.
 *   • Watchdog: if playback hasn't started ~3s after the overlay tap, the
 *     page listens for the visitor's NEXT tap anywhere and retries then.
 *     Chrome on mobile can drop the first play() when the page is busy
 *     decoding five videos at once; a retry inside a fresh gesture always
 *     works.
 *   • We play at full volume immediately (muted-start hacks leave iOS
 *     elements silent), then dip-and-raise for a soft entry feel.
 */

export interface MusicState {
  playing: boolean;
  /** a play() attempt was blocked by the browser */
  blocked: boolean;
}

type Listener = (s: MusicState) => void;

const TARGET_VOLUME = 0.55;

class MusicController {
  private el: HTMLAudioElement | null = null;
  private dipTimer: number | null = null;
  private watchdogTimer: number | null = null;
  private tapRetry: (() => void) | null = null;
  private listeners = new Set<Listener>();
  state: MusicState = { playing: false, blocked: false };

  /** Create (or reuse) the audio element and mount it in the document. */
  ensure(): HTMLAudioElement {
    if (!this.el) {
      const el = document.createElement("audio");
      el.src = invitation.music.src;
      el.loop = true;
      el.preload = "auto";
      el.setAttribute("playsinline", "");
      el.setAttribute("aria-hidden", "true");
      el.style.display = "none";
      document.body.appendChild(el);
      this.el = el;
    }
    return this.el;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.state);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn(this.state));
  }

  /**
   * Must be called synchronously from a click/tap handler to work on
   * mobile. Fire-and-forget is fine; the watchdog + tap retry below cover
   * browsers that drop the first attempt.
   */
  start(): void {
    const el = this.ensure();
    const attempt = () => {
      el.play().then(
        () => {
          this.state = { playing: true, blocked: false };
          this.emit();
          this.softEntry(el);
          this.clearRetry();
        },
        () => {
          // First attempt failed: blocked, or the element wasn't ready.
          this.state = { playing: false, blocked: true };
          this.emit();
          this.armTapRetry();
        }
      );
    };

    // If the element hasn't loaded enough yet, wait for data instead of
    // firing play() into a not-ready element (Chrome Android drops that).
    if (el.readyState >= 2) {
      attempt();
    } else {
      const onReady = () => {
        el.removeEventListener("loadeddata", onReady);
        attempt();
      };
      el.addEventListener("loadeddata", onReady, { once: true });
      // Still try immediately; readyState checks are best-effort.
      attempt();
    }

    // Watchdog: 3s later, if still silent, the tap-retry listener is armed
    // regardless of what the first play() reported.
    if (this.watchdogTimer) window.clearTimeout(this.watchdogTimer);
    this.watchdogTimer = window.setTimeout(() => {
      this.watchdogTimer = null;
      if (!this.state.playing) this.armTapRetry();
    }, 3000);
  }

  /** Retry playback on the visitor's next tap anywhere on the page. */
  private armTapRetry(): void {
    if (this.tapRetry) return; // already armed
    const onFirstTap = () => {
      this.removeTapRetry();
      this.start();
    };
    this.tapRetry = onFirstTap;
    window.addEventListener("pointerdown", onFirstTap, { once: true });
    window.addEventListener("touchstart", onFirstTap, {
      once: true,
      passive: true,
    });
    window.addEventListener("keydown", onFirstTap, { once: true });
  }

  private removeTapRetry(): void {
    if (!this.tapRetry) return;
    window.removeEventListener("pointerdown", this.tapRetry);
    window.removeEventListener("touchstart", this.tapRetry);
    window.removeEventListener("keydown", this.tapRetry);
    this.tapRetry = null;
  }

  private clearRetry(): void {
    if (this.watchdogTimer) {
      window.clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
    this.removeTapRetry();
  }

  /** Quick dip from 0.12 → 0.55 that reads as "fading in" without muting. */
  private softEntry(el: HTMLAudioElement): void {
    if (this.dipTimer) window.clearInterval(this.dipTimer);
    el.volume = 0.12;
    this.dipTimer = window.setInterval(() => {
      el.volume = Math.min(TARGET_VOLUME, el.volume + 0.05);
      if (el.volume >= TARGET_VOLUME && this.dipTimer) {
        window.clearInterval(this.dipTimer);
        this.dipTimer = null;
      }
    }, 140);
  }

  stop(): void {
    const el = this.el;
    if (el) {
      if (this.dipTimer) window.clearInterval(this.dipTimer);
      this.dipTimer = null;
      el.pause();
      el.currentTime = 0;
    }
    this.clearRetry();
    this.state = { playing: false, blocked: false };
    this.emit();
  }

  toggle(): void {
    if (this.state.playing) this.stop();
    else this.start();
  }
}

export const musicController = new MusicController();