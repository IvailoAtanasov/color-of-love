"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useIntro } from "./IntroProvider";
import { prefersReducedMotion } from "@/lib/gsap";

const SEEN_KEY = "col-intro-seen";

/** Counter 0→100, then the curtain slides up. Shown once per browser session. */
export function Preloader() {
  const { setReady } = useIntro();
  const [count, setCount] = useState(0);
  const [lifted, setLifted] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}
    if (seen || prefersReducedMotion()) {
      // Skip the intro on repeat visits (deferred so it runs outside the effect body).
      const t = setTimeout(() => {
        setGone(true);
        setReady(true);
      }, 0);
      return () => clearTimeout(t);
    }
    let c = 0;
    const id = setInterval(() => {
      c = Math.min(100, c + 1 + Math.floor(Math.random() * 6));
      setCount(c);
      if (c >= 100) {
        clearInterval(id);
        setTimeout(() => {
          setLifted(true);
          setReady(true);
          try {
            sessionStorage.setItem(SEEN_KEY, "1");
          } catch {}
          setTimeout(() => setGone(true), 1200);
        }, 350);
      }
    }, 40);
    return () => clearInterval(id);
  }, [setReady]);

  if (gone) return null;

  return (
    <div
      aria-hidden="true"
      className="preloader-failsafe fixed inset-0 z-[100] flex flex-col justify-between bg-espresso p-6 text-cashmere transition-transform duration-[1100ms] ease-in-out-expo sm:p-8"
      style={{ transform: lifted ? "translateY(-100%)" : "none" }}
    >
      <div className="flex items-start justify-between">
        <Image src="/brand/logo-light.png" alt="" width={113} height={110} priority />
        <span className="eyebrow text-latte">Зареждане</span>
      </div>
      <div className="flex items-end justify-between gap-6">
        <span className="font-display text-[clamp(40px,6vw,90px)] italic text-terra-light">
          Отпусни се.
        </span>
        <span className="font-display text-[clamp(120px,22vw,340px)] leading-[0.8] [font-variant-numeric:lining-nums_tabular-nums]">
          {count}
        </span>
      </div>
    </div>
  );
}
