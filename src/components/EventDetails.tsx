import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { invitation } from "../config/invitation";

gsap.registerPlugin(ScrollTrigger);

export const EventDetails: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".detail-card",
        { opacity: 0, y: 46 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".details-grid",
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="reveal-section" ref={sectionRef} id="details">
      <div className="section-inner">
        <h2 className="section-title">The Grand Adventure</h2>
        <p className="section-subtitle">Everything you need for the day</p>

        <div className="details-grid">
          <div className="detail-card">
            <div className="icon" aria-hidden>📅</div>
            <div className="label">Date</div>
            <div className="value">{invitation.date}</div>
          </div>
          <div className="detail-card">
            <div className="icon" aria-hidden>🕑</div>
            <div className="label">Time</div>
            <div className="value">{invitation.time}</div>
          </div>
          <div className="detail-card">
            <div className="icon" aria-hidden>🏡</div>
            <div className="label">Venue</div>
            <div className="value">{invitation.venue}</div>
          </div>
          <div className="detail-card">
            <div className="icon" aria-hidden>📍</div>
            <div className="label">Address</div>
            <div className="value">{invitation.address}</div>
          </div>
        </div>

        <div className="center-block">
          <a
            className="maps-btn"
            href={invitation.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            🧭 Get Directions
          </a>
        </div>
      </div>
    </section>
  );
};