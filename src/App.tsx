import React from "react";
import { OpeningOverlay } from "./components/OpeningOverlay";
import { Story } from "./components/Story";
import { InvitationCard } from "./components/InvitationCard";
import { EventDetails } from "./components/EventDetails";
import { Rsvp } from "./components/Rsvp";
import { MusicControl } from "./components/MusicControl";
import { ProgressRail } from "./components/ProgressRail";
import { invitation } from "./config/invitation";

/**
 * The Enchanted Birthday Garden — premium scroll-reactive digital
 * invitation. Structure:
 *   1. Story        — five cinematic Flow clips on a sticky HyperMotion stage
 *   2. Invitation   — the editable card reveal
 *   3. Details      — date / time / venue / maps
 *   4. RSVP         — functional reply form
 * Music and progress controls float above everything.
 */
export default function App() {
  return (
    <main>
      <OpeningOverlay />
      <Story />
      <InvitationCard />
      <EventDetails />
      {invitation.rsvp.enabled && <Rsvp />}
      <footer className="footer-note">
        Made with magic for {invitation.childName}'s {invitation.age}th birthday 🧸
      </footer>

      <MusicControl />
      <ProgressRail />
    </main>
  );
}