"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useIntro } from "@/components/motion/IntroProvider";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { site } from "@/content/site";

const lines = ["Красотата", "не е рутина.", "Тя е ритуал."];

/**
 * Full-screen salon. The mouse steers a "camera" (pan + slight 3D tilt) around the room;
 * when idle, or on touch devices, it drifts on its own.
 * The booking button floats above everything (BookingFab) and parks in #hero-booking-slot.
 */
export function Hero() {
  const { ready } = useIntro();
  const root = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const ui = useRef<HTMLDivElement>(null);

  // Camera
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let mx = 0, my = 0, nx = 0, ny = 0, last = 0, raf = 0;
    const onMove = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      last = performance.now();
    };
    const loop = (t: number) => {
      const idle = t - last > 2500;
      const tx = idle ? Math.sin(t / 3200) * 0.6 : mx;
      const ty = idle ? Math.cos(t / 4100) * 0.35 : my;
      nx += (tx - nx) * 0.05;
      ny += (ty - ny) * 0.05;
      if (cam.current)
        cam.current.style.transform = `translate3d(${-nx * 45}px, ${-ny * 28}px, 0) rotateY(${nx * 4}deg) rotateX(${-ny * 3}deg) scale(1.08)`;
      if (ui.current) ui.current.style.transform = `translate3d(${nx * 14}px, ${ny * 10}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Intro: camera dolly-in + masked line reveal
  useGSAP(
    () => {
      if (!ready) return;
      if (prefersReducedMotion()) {
        gsap.set(".hero-line, .hero-fade", { yPercent: 0, y: 0, opacity: 1 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.fromTo(".hero-photo", { scale: 1.35 }, { scale: 1, duration: 2.4, ease: "expo.inOut" }, 0)
        .fromTo(".hero-line", { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.12 }, 0.4)
        .fromTo(".hero-fade", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 1);
    },
    { scope: root, dependencies: [ready] }
  );

  return (
    <section
      id="home"
      ref={root}
      data-nav-theme="dark"
      className="relative h-svh min-h-[620px] overflow-hidden bg-roast text-cashmere [perspective:1400px]"
    >
      <div ref={cam} className="absolute -inset-[7%] will-change-transform">
        <div className="hero-photo absolute inset-0">
          <Image
            src="/images/hero.jpg"
            alt={`Интериорът на ${site.name} – арки с огледала и фризьорски столове`}
            fill
            priority
            sizes="115vw"
            className="object-cover object-[50%_45%]"
          />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_50%,rgba(46,32,25,.28),rgba(46,32,25,.72))]"
      />

      <div
        ref={ui}
        className="absolute inset-0 flex flex-col justify-center gap-10 px-[6vw] pb-24 pt-32 md:flex-row md:items-center md:justify-between"
      >
        <div id="hero-booking-slot" aria-hidden="true" className="order-2 hidden size-[210px] shrink-0 md:order-1 md:block" />
        <div className="order-1 ml-auto max-w-[680px] text-right md:order-2">
          <h1 className="font-display text-[clamp(52px,7vw,112px)] font-medium leading-[0.92] tracking-[-0.02em]">
            {lines.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.08em]">
                <span
                  className={`hero-line inline-block ${i === 1 ? "italic text-terra-light" : ""}`}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p className="hero-fade ml-auto mt-5 max-w-[340px] text-base leading-relaxed text-cashmere-deep opacity-0">
            Коса, нокти, лице и грим. Пространство, в което времето тече по-бавно.
          </p>
        </div>
      </div>

      <div className="hero-fade absolute inset-x-[6vw] bottom-8 flex flex-wrap justify-between gap-4 text-xs uppercase tracking-[0.25em] text-cashmere-deep opacity-0">
        <span>
          {site.city} · от {site.since}
        </span>
        <span>Скролни ↓</span>
        <span className="hidden md:inline">Движи мишката – разгледай салона</span>
      </div>
    </section>
  );
}
