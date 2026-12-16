"use client";

import { useEffect, useRef } from "react";
import { useIntro } from "@/components/motion/IntroProvider";
import { trackBookingClick } from "@/lib/analytics";

const SIZE = 210;

/**
 * The "Резервирай час" button floats above the page. It parks in #hero-booking-slot on the
 * first screen, docks small in the bottom-right corner while scrolling, and flies into
 * #contact-booking-slot when the contact section comes into view. On phones it shrinks away
 * while the services screen is in view (the cards carry their own booking link).
 */
export function BookingFab() {
  const { ready } = useIntro();
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let fx = NaN, fy = NaN, fs = 1, raf = 0;
    const visible = (el: HTMLElement | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.width > 0 ? r : null;
    };
    const loop = () => {
      const W = window.innerWidth, H = window.innerHeight;
      const hero = visible(document.getElementById("hero-booking-slot"));
      const dock = visible(document.getElementById("contact-booking-slot"));
      const small = W < 768;
      let gx = W - (small ? 64 : 96), gy = H - (small ? 64 : 96), gs = small ? 0.42 : 0.55;
      if (hero && hero.top + hero.height / 2 > H * 0.12) {
        gx = hero.left + hero.width / 2; gy = hero.top + hero.height / 2; gs = hero.width / SIZE;
      } else if (dock && dock.top < H * 0.8 && dock.bottom > 0) {
        gx = dock.left + dock.width / 2; gy = dock.top + dock.height / 2; gs = 1;
      }
      // On phones the services cards fill the screen and have their own "Запази час": step aside.
      const svc = small ? document.getElementById("services")?.getBoundingClientRect() : null;
      if (svc && svc.top < H * 0.35 && svc.bottom > H * 0.75) gs = 0;
      if (Number.isNaN(fx)) { fx = gx; fy = gy; fs = gs; }
      fx += (gx - fx) * 0.12; fy += (gy - fy) * 0.12; fs += (gs - fs) * 0.12;
      if (ref.current)
        ref.current.style.transform = `translate(${fx - SIZE / 2}px, ${fy - SIZE / 2}px) scale(${fs})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <a
      ref={ref}
      href="#contact"
      onClick={() => trackBookingClick("floating_button")}
      aria-label="Резервирай час"
      className="group fixed left-0 top-0 z-[60] block will-change-transform transition-opacity delay-700 duration-700"
      style={{ width: SIZE, height: SIZE, opacity: ready ? 1 : 0, pointerEvents: ready ? "auto" : "none" }}
    >
      <span
        data-magnetic
        data-cursor="Към формата"
        className="relative flex size-full items-center justify-center text-cashmere transition-transform duration-400 ease-out-expo"
      >
        <span aria-hidden="true" className="animate-pulse-ring absolute inset-10 rounded-full border border-terra-light" />
        <svg viewBox="0 0 200 200" aria-hidden="true" className="animate-spin-slow absolute inset-0 size-full">
          <defs>
            <path id="fab-ring" d="M100,100 m-86,0 a86,86 0 1,1 172,0 a86,86 0 1,1 -172,0" />
          </defs>
          <text fill="#EFE6DA" fontSize="13" fontWeight="700" className="font-sans">
            <textPath href="#fab-ring" textLength="536" lengthAdjust="spacing">РЕЗЕРВИРАЙ ЧАС ✦ РЕЗЕРВИРАЙ ЧАС ✦ РЕЗЕРВИРАЙ ЧАС ✦</textPath>
          </text>
        </svg>
        <span className="relative flex size-32 flex-col items-center justify-center rounded-full bg-terra text-center font-display text-2xl italic leading-none shadow-[0_20px_50px_-20px_rgba(0,0,0,.6)] transition-transform duration-500 ease-out-expo group-hover:-rotate-[8deg] group-hover:scale-110">
          Резервирай
          <br />
          час
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="mt-1.5">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </span>
      </span>
    </a>
  );
}
