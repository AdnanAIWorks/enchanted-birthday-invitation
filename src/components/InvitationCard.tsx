import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { invitation } from "../config/invitation";

gsap.registerPlugin(ScrollTrigger);

/**
 * The final invitation card — editable React/HTML/CSS (never burned into a
 * video). All content comes from src/config/invitation.ts. A cinematic
 * GSAP reveal transitions from the video story into the card.
 */
export const InvitationCard: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 90, scale: 0.92, rotateX: 8 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 72%",
            end: "top 30%",
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        ".card-flourish",
        { opacity: 0, scale: 0 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: "back.out(2)",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top 55%",
            toggleActions: "play none none none",
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="reveal-section" ref={sectionRef} id="invitation">
      <div className="section-inner">
        <div className="invite-card" ref={cardRef}>
          <div className="ornament-border" />
          <span className="corner card-flourish">❧</span>
          <span className="corner card-flourish">❧</span>
          <span className="corner card-flourish">❧</span>
          <span className="corner card-flourish">❧</span>

          <div className="invited-script">You're Invited!</div>

          <div className="child-name">{invitation.childName}</div>
          <div className="age-line">{invitation.age}th Birthday Celebration</div>

          <div className="card-divider">✦</div>

          <div className="detail-line">
            <span className="label">When</span>
            {invitation.date}
          </div>
          <div className="detail-line" style={{ marginTop: "0.9em" }}>
            <span className="label">Time</span>
            {invitation.time}
          </div>
          <div className="detail-line" style={{ marginTop: "0.9em" }}>
            <span className="label">Where</span>
            {invitation.venue}
            <br />
            {invitation.address}
          </div>

          <p className="card-message">“{invitation.invitationMessage}”</p>

          <div className="card-bear card-flourish" aria-hidden>
            🧸🎀
          </div>

          <p
            className="card-message"
            style={{ marginTop: "0.6em", fontSize: "0.9em" }}
          >
            {invitation.cardFooter}
          </p>
        </div>
      </div>
    </section>
  );
};