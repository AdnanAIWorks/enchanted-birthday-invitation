# 🧸 The Enchanted Birthday Garden — Premium Digital Invitation

A cinematic, scroll-reactive kids birthday invitation. Five Google Flow
videos play as a directed story on a sticky stage, then the experience
reveals an elegant invitation card, event details, and a working RSVP flow.

**Stack:** React + TypeScript · Vite · GSAP · a local HyperMotion motion
engine (see "About HyperMotion" below) · Remotion (sequence composition).

---

## Quick start

```bash
npm install
npm run dev        # live invitation at the printed localhost URL
npm run build      # production build into dist/
npm run preview    # serve the production build locally
```

Optional Remotion tools (preview/export the sequence as a standalone film):

```bash
npm run remotion:studio   # Remotion Studio — preview the 9:16 composition
npm run remotion:render   # render out/invitation.mp4
```

## Personalizing for a new customer

**One file to edit: `src/config/invitation.ts`.** Everything customer-facing
lives there — name, age, date, time, venue, address, maps URL, invitation
message, card footer, RSVP settings, and music. The design, animation
system, and scene structure never need to change.

### Videos

Drop the Google Flow clips into `public/videos/` and reference them from
the `scenes` array in `src/config/invitation.ts` (id, src, poster, caption,
headline). The current five clips are 720×1280 (9:16), 24 fps, 8 s each.
The stage plays them edge-to-edge with a slow Ken Burns push-in and
dissolves between scenes.

**Two hard requirements for the video files** (both were real bugs on
mobile, so don't skip these when swapping in new Flow exports):

1. **Faststart (moov atom first).** Flow/Chrome downloads sometimes write
   the MP4 index at the END of the file, so a phone must download the
   entire clip before it can show a single frame. Re-encode any new clip
   losslessly with:

   ```bash
   ffmpeg -i input.mp4 -c:v copy -movflags +faststart output.mp4
   ```

2. **A poster frame.** Put a small JPEG (≈360px wide) in `public/posters/`
   named after the clip. It shows instantly while the video buffers, so a
   visitor never sees a black screen. Generate one with:

   ```bash
   ffmpeg -ss 0.5 -i input.mp4 -frames:v 1 -vf "scale=360:-2" -q:v 6 poster.jpg
   ```

To add or remove scenes, just add or remove entries in `scenes` — scroll
length, captions, and transitions adapt automatically.

### Music

Put an audio file in `public/music/` and point `music.src` at it. The
bundled `enchanted-waltz.mp3` is a self-generated, royalty-free 31.8 s
stereo bed: a gentle 3/4 waltz with music-box melody, oom-pah-pah
accompaniment, glockenspiel sparkle, and delay ambience. Regenerate or
re-tune it with `node scripts/generate-music.mjs` (tempo, chords, melody,
and timbres are all at the top of the file), or swap in a licensed
orchestral track for production.

**Use MP3/M4A, not WAV**: the WAV master (`enchanted-waltz.wav`) is the
editing source; the shipped `enchanted-waltz.mp3` is 450 KB instead of
5.4 MB and plays reliably on iOS Safari and Android Chrome, which handle
WAV poorly. If you regenerate, re-encode:

```bash
ffmpeg -i public/music/enchanted-waltz.wav -c:a libmp3lame -q:a 2 public/music/enchanted-waltz.mp3
```

### How music playback is unlocked on mobile

Visitors first see an **"Open with music / Enter quietly"** overlay. The
button tap is a real user gesture, so Android Chrome, iOS Safari, and every
other mobile browser allow audio to start there — this is the pattern
commercial digital invitations use. The audio element lives in a shared
controller (`src/audio/musicController.ts`) driven by the overlay tap and
the floating ♪ toggle. If a browser ever blocks a play attempt anyway, the
♪ button pulses with a "tap for music" hint.

iOS gotcha for testers: an iPhone's **silent/side switch silences web
audio** — if there's no sound on an iPhone, flip the switch (or check
Control Center volume), it is not a bug.

## RSVP — wiring a real backend

The form is fully functional in **demo mode**: it validates, shows an
accept/decline confirmation, and states clearly that responses are not
delivered anywhere. To collect real replies, set `rsvp.endpoint` in
`src/config/invitation.ts` to any JSON-accepting URL, for example:

- **Formspree:** `https://formspree.io/f/xxxxxxx`
- **Basin / Getform / your own API:** any endpoint accepting POST JSON

The form POSTs:

```json
{
  "guestName": "Aunt Rosa",
  "numberOfGuests": 1,
  "attendance": "yes",
  "message": "…",
  "event": "Olivia's 5th Birthday",
  "submittedAt": "2026-12-20T12:00:00.000Z"
}
```

Set `rsvp.enabled: false` to hide the section entirely.

## About HyperMotion

The brief called for HyperMotion. The `hypermotion` package on npm
(v1.0.x, published 2025-01) is an unpublished placeholder — its README says
"NOT YET AVAILABLE for production use" and it ships two stub functions
with no motion code, and there is no published 2.x. Rather than pretend,
this project implements the HyperMotion contract locally in
`src/hyperMotion/index.ts`: a single `requestAnimationFrame` pipeline that
publishes smoothed scroll state (position, velocity, page progress, time)
to every registered motion channel — video opacity/zoom windows, dissolve
veil, caption timing, 2.5D parallax layers, progress rail. If you have a
different "HyperMotion" product in mind (a specific library or service),
point me at it and the engine can be re-targeted, since all motion flows
through that one module.

**About Remotion:** the live invitation drives video sequence and timing
from scroll (that is what makes it interactive), so the scroll stage owns
the experience. Remotion is integrated as the composition/film layer:
`src/remotion/BirthdayInvitation.tsx` defines a 1080×1920 composition with
the same scene order, per-scene durations, cross-dissolves, captions,
music, and a closing title card — preview it with `npm run remotion:studio`
or render it to MP4 with `npm run remotion:render`. Both the page and the
composition read the same `scenes` config, so timing changes apply to both.

## Project layout

```
src/
  config/invitation.ts     ← ALL customer-editable content + scene list
  hyperMotion/index.ts     ← scroll-reactive motion engine
  components/
    Story.tsx              ← sticky cinematic stage (videos, parallax, captions)
    Decorations.tsx        ← balloons, butterflies, bubbles, sparkles, petals
    InvitationCard.tsx     ← the reveal card (gold border, floral corners)
    EventDetails.tsx       ← date/time/venue/address + Google Maps link
    Rsvp.tsx               ← reply form with honest demo/real endpoint modes
    MusicControl.tsx       ← autoplay-safe music toggle
    ProgressRail.tsx       ← elegant progress indicator
  remotion/BirthdayInvitation.tsx  ← Remotion composition (film export)
remotion/index.tsx         ← Remotion root (1080×1920, 30 fps)
public/videos/             ← the five Google Flow clips
public/music/              ← royalty-free music bed
```

## Design notes

- **Mobile-first:** 9:16 stage, `100dvh`, safe-area insets, fluid
  `clamp()` typography, zero horizontal overflow (verified at 390 px).
- **Performance:** only scenes near the viewport decode/play; the first
  two clips preload; all per-frame work is transform/opacity only;
  `prefers-reduced-motion` disables ambient animation.
- **Navigation:** scroll hint on scene one, progress rail with dots, and a
  fixed music toggle. No menus, no clutter.