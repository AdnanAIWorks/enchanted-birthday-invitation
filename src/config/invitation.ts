/**
 * ─────────────────────────────────────────────────────────────
 *  INVITATION CONFIGURATION — the ONLY file a new customer edits
 * ─────────────────────────────────────────────────────────────
 *  Change the details below and the entire invitation updates.
 *  No animation, layout, or video changes are required.
 */

export interface InvitationConfig {
  childName: string;
  age: number;
  /** Short display date, e.g. "Saturday, March 14th" */
  date: string;
  time: string;
  venue: string;
  address: string;
  /** Google Maps directions link (use a /maps/dir/ or place URL) */
  mapsUrl: string;
  invitationMessage: string;
  /** Optional footer note on the card */
  cardFooter: string;
  rsvp: {
    enabled: boolean;
    /**
     * Where RSVP responses go.
     * Leave "demo" to run the built-in demo flow (responses are shown on
     * screen but NOT delivered anywhere — see README for the integration
     * notes, e.g. a Formspree / Google Forms / custom endpoint URL).
     */
    endpoint: "demo" | string;
  };
  music: {
    /** Path to the audio file inside /public */
    src: string;
    /** Label shown in the music button tooltip */
    title: string;
  };
}

export const invitation: InvitationConfig = {
  childName: "Olivia",
  age: 5,
  date: "Saturday, March 14th, 2027",
  time: "2:00 PM – 5:00 PM",
  venue: "The Enchanted Garden Pavilion",
  address: "123 Blossom Lane, Springfield",
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=123+Blossom+Lane+Springfield",
  invitationMessage:
    "Join us for a magical day filled with fun, laughter, games, and unforgettable memories!",
  cardFooter: "Little footprints, big magic — we can't wait to celebrate with you.",
  rsvp: {
    enabled: true,
    endpoint: "demo", // e.g. "https://formspree.io/f/xxxxxxx" — see README §RSVP
  },
  music: {
    /** MP3 (not WAV): ~12x smaller and universally playable on iOS/Android. */
    src: "/music/enchanted-waltz.mp3",
    title: "Enchanted Waltz",
  },
};

/** The five Google Flow scenes, in cinematic order. */
export interface SceneConfig {
  id: string;
  /** Public path to the video (place files in /public/videos) */
  src: string;
  /**
   * Poster frame shown until the clip has decoded (place in /public/posters).
   * Guarantees a beautiful first frame instead of a black screen.
   */
  poster: string;
  /** Short editorial caption shown over the scene (never technical) */
  caption: string;
  /** One-line story beat rendered as animated typography */
  headline: string;
}

export const scenes: SceneConfig[] = [
  {
    id: "garden",
    src: "/videos/scene-01-garden-entrance.mp4",
    poster: "/posters/scene-01-garden-entrance.jpg",
    caption: "The garden awakens",
    headline: "Beyond the garden gate…",
  },
  {
    id: "teddy",
    src: "/videos/scene-02-teddy-intro.mp4",
    poster: "/posters/scene-02-teddy-intro.jpg",
    caption: "A very special friend",
    headline: "…a little bear has a secret.",
  },
  {
    id: "celebration",
    src: "/videos/scene-03-celebration.mp4",
    poster: "/posters/scene-03-celebration.jpg",
    caption: "Balloons & sunshine",
    headline: "The whole garden is celebrating!",
  },
  {
    id: "cake",
    src: "/videos/scene-04-cake.mp4",
    poster: "/posters/scene-04-cake.jpg",
    caption: "Something sweet",
    headline: "A cake fit for a birthday star…",
  },
  {
    id: "magic",
    src: "/videos/scene-05-teddy-magic.mp4",
    poster: "/posters/scene-05-teddy-magic.jpg",
    caption: "A magical surprise",
    headline: "…and gifts kissed by stardust.",
  },
];