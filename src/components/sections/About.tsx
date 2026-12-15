"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const text =
  "Не правим поредната прическа. Правим онзи момент, в който се поглеждаш в огледалото и се усмихваш. Без бързане. Без шаблони. Само ти – в най-добрата си версия.";

/** The statement "inks in" word by word as you scroll. */
export function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".about-word",
          { opacity: 0.16 },
          {
            opacity: 1,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: { trigger: ".about-text", start: "top 80%", end: "bottom 45%", scrub: true },
          }
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="about" ref={root} data-nav-theme="light" className="mx-auto max-w-[1240px] px-6 py-32 sm:px-8 md:py-40">
      <p className="eyebrow mb-10 text-cocoa">(02) За нас</p>
      <p className="about-text font-display text-[clamp(36px,5vw,76px)] font-medium leading-[1.08] tracking-[-0.01em]">
        {text.split(" ").map((word, i) => (
          <span key={i} className="about-word">
            {word}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
