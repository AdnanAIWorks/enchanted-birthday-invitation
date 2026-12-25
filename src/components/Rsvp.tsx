import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { invitation } from "../config/invitation";

gsap.registerPlugin(ScrollTrigger);

type Attendance = "yes" | "no" | null;

/**
 * RSVP form.
 *
 * HONEST SUBMISSION: when rsvp.endpoint === "demo" (the default), the form
 * validates and shows a confirmation, but responses are NOT stored or
 * delivered anywhere. To wire a real backend, set rsvp.endpoint in
 * src/config/invitation.ts to your form URL (Formspree, Google Forms via
 * formsubmit, Basin, or your own API) — the POST below already sends
 * JSON to that endpoint. See README §RSVP.
 */
export const Rsvp: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [name, setName] = useState("");
  const [guests, setGuests] = useState(1);
  const [attendance, setAttendance] = useState<Attendance>(null);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".rsvp-form",
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".rsvp-form",
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attendance) return;
    setStatus("sending");

    const payload = {
      guestName: name.trim(),
      numberOfGuests: guests,
      attendance,
      message: message.trim(),
      event: `${invitation.childName}'s ${invitation.age}th Birthday`,
      submittedAt: new Date().toISOString(),
    };

    try {
      if (invitation.rsvp.endpoint !== "demo") {
        const res = await fetch(invitation.rsvp.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } else {
        // Demo mode: simulate latency only. No data leaves the browser.
        await new Promise((r) => setTimeout(r, 600));
      }
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="reveal-section" ref={sectionRef} id="rsvp">
      <div className="section-inner">
        <h2 className="section-title">Will You Join the Magic?</h2>
        <p className="section-subtitle">Kindly reply by {invitation.date}</p>

        {status === "sent" ? (
          <div className="rsvp-form rsvp-success" role="status">
            <div className="big">
              {attendance === "yes" ? "Hooray!" : "Oh, what a shame…"}
            </div>
            <p>
              {attendance === "yes"
                ? `Thank you, ${name || "friend"}! We've noted your reply. Get ready for a magical day with ${invitation.childName}!`
                : `Thank you for letting us know, ${name || "friend"}. You'll be missed at the celebration!`}
            </p>
            {invitation.rsvp.endpoint === "demo" && (
              <p className="rsvp-note">
                ⚠️ Demo mode: this response was displayed on screen but was NOT
                delivered to a host. Set <code>rsvp.endpoint</code> in
                src/config/invitation.ts to receive real replies.
              </p>
            )}
          </div>
        ) : (
          <form className="rsvp-form" onSubmit={submit}>
            <div className="form-field">
              <label htmlFor="rsvp-name">Your name</label>
              <input
                id="rsvp-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aunt Rosa"
                autoComplete="name"
              />
            </div>

            <div className="form-field">
              <label htmlFor="rsvp-guests">Number of guests</label>
              <select
                id="rsvp-guests"
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "guest" : "guests"}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Will you attend?</label>
              <div className="attendance-toggle">
                <button
                  type="button"
                  className={attendance === "yes" ? "selected-yes" : ""}
                  onClick={() => setAttendance("yes")}
                  aria-pressed={attendance === "yes"}
                >
                  🎉 Joyfully accept
                </button>
                <button
                  type="button"
                  className={attendance === "no" ? "selected-no" : ""}
                  onClick={() => setAttendance("no")}
                  aria-pressed={attendance === "no"}
                >
                  😢 Regretfully decline
                </button>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="rsvp-message">Message (optional)</label>
              <textarea
                id="rsvp-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="A birthday wish, dietary notes, song requests…"
                maxLength={500}
              />
            </div>

            <button
              className="rsvp-submit"
              type="submit"
              disabled={attendance === null || status === "sending"}
            >
              {status === "sending"
                ? "Sending…"
                : attendance === "no"
                ? "Send my reply"
                : "Send my RSVP"}
            </button>

            {status === "error" && (
              <p className="rsvp-note" role="alert">
                Something went wrong sending your reply. Please try again, or
                contact the host directly.
              </p>
            )}

            {invitation.rsvp.endpoint === "demo" && (
              <p className="rsvp-note">
                Demo mode — responses are confirmed on screen only and are not
                delivered anywhere yet. See README §RSVP to connect a backend.
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
};