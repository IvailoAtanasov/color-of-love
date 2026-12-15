"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { services, type ServiceCategory } from "@/content/site";

const tones: Record<ServiceCategory["tone"], string> = {
  light: "bg-cashmere text-espresso",
  muted: "bg-terra-muted text-cashmere",
  sand: "bg-sand text-roast",
  dark: "bg-[#6f4e37] text-cashmere",
};

/** Desktop: the section pins and the cards scroll sideways. Mobile: cards stack. */
export function Services() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section
      id="services"
      ref={root}
      data-nav-theme="dark"
      aria-labelledby="services-title"
      className="overflow-hidden bg-cappuccino text-cashmere"
    >
      <div ref={track} className="flex flex-col md:h-svh md:w-max md:flex-row">
        <div className="flex flex-col justify-between gap-10 px-6 pb-12 pt-32 md:w-[min(80vw,640px)] md:px-12 md:pb-12">
          <p className="eyebrow text-latte">(01) Услуги</p>
          <h2 id="services-title" className="font-display text-[clamp(56px,8vw,128px)] font-medium leading-[0.9] tracking-[-0.02em]">
            Избери своя <em className="text-[#c9a08a]">ритуал</em>{" "}
            <span aria-hidden="true" className="hidden md:inline">→</span>
          </h2>
        </div>

        {services.map((cat, i) => (
          <article
            key={cat.id}
            className={`flex flex-col justify-center gap-9 px-6 py-16 md:h-svh md:w-[min(86vw,620px)] md:px-11 md:pb-[150px] md:pt-[110px] ${tones[cat.tone]}`}
          >
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-baseline gap-5">
                <span className="font-display text-[clamp(56px,6vw,96px)] italic leading-none opacity-75">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-[clamp(44px,5vw,80px)] font-medium leading-none">{cat.name}</h3>
              </div>
              <svg width="56" height="56" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="animate-spin-slow shrink-0">
                <path d="M50 4v92M4 50h92M17 17l66 66M83 17 17 83" />
              </svg>
            </div>
            <ul>
              {cat.items.map((item) => (
                <li key={item.name} className="flex justify-between gap-4 border-t border-current py-4 text-[17px]">
                  <span>{item.name}</span>
                  <span className="font-bold">{item.price}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
