"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useIntro } from "@/components/motion/IntroProvider";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { site } from "@/content/site";

const lines = ["Красотата", "не е рутина.", "Тя е ритуал."];
/** Staggered lines: left, indented, right (phones: all left). */
const lineAlign = ["", "md:pl-[14vw]", "md:text-right"];

/**
 * Full-screen salon. The mouse steers a "camera" (pan + slight 3D tilt) around the room.
 * On touch screens the photo is shown at full width and a sideways swipe slides across it (touchCamera).
 * When idle the desktop camera drifts on its own.
 * The booking button floats above everything (BookingFab) and parks in #hero-booking-slot.
 */
export function Hero() {
  const { ready } = useIntro();
  const root = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const ui = useRef<HTMLDivElement>(null);

  // Camera
  useEffect(() => {
    const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (touch) return touchCamera(root.current!, cam.current!);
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
      className="relative h-svh min-h-[620px] touch-pan-y overflow-hidden bg-roast text-cashmere [perspective:1400px]"
    >
      <div ref={cam} className="hero-cam absolute -inset-[7%] will-change-transform">
        <div className="hero-photo absolute inset-0">
          <Image
            src="/images/hero.jpg"
            alt={`Интериорът на ${site.name} – арки с огледала и фризьорски столове`}
            fill
            priority
            sizes="(max-width: 1024px) 190vh, 115vw"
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
        className="absolute inset-0 flex flex-col justify-center gap-6 px-[6vw] pb-28 pt-28 md:justify-end md:gap-8 md:px-[4vw] md:pb-24 md:pt-32"
      >
        {/* Oversized headline across the whole screen; each line sits at a different indent. */}
        <h1 className="font-display text-[clamp(54px,min(17vw,10svh),110px)] font-medium leading-[0.86] tracking-[-0.035em] md:text-[clamp(88px,min(11.5vw,16svh),230px)] md:tracking-[-0.045em]">
          {lines.map((line, i) => (
            <span key={line} className={`block overflow-hidden pb-[0.06em] ${lineAlign[i]}`}>
              <span className={`hero-line inline-block ${i === 1 ? "italic text-terra-light" : ""}`}>{line}</span>
            </span>
          ))}
        </h1>
        <div className="flex flex-col-reverse items-start gap-5 md:flex-row md:items-end md:justify-between md:gap-6">
          {/* The floating "Резервирай час" button parks here: under the headline on the left. */}
          <div id="hero-booking-slot" aria-hidden="true" className="size-[clamp(130px,22svh,180px)] shrink-0 md:size-[clamp(130px,20svh,210px)]" />
          <p className="hero-fade max-w-[300px] text-sm md:max-w-[340px] md:text-right leading-relaxed text-cashmere-deep opacity-0 md:text-base">
            Коса, нокти, лице и грим. Пространство, в което времето тече по-бавно.
          </p>
        </div>
      </div>

      {/* On touch screens: two short lines on the left, clear of the floating booking button */}
      <div className="hero-fade absolute bottom-8 left-[6vw] right-[calc(6vw+110px)] flex flex-col gap-2 text-xs uppercase tracking-[0.2em] text-cashmere-deep opacity-0 pointer-fine:right-[6vw] pointer-fine:flex-row pointer-fine:flex-wrap pointer-fine:justify-between pointer-fine:gap-4 pointer-fine:tracking-[0.25em]">
        <span>
          {site.city} · {site.district}
        </span>
        <span className="hidden pointer-fine:inline">Скролни ↓</span>
        <span className="hidden pointer-fine:inline">Движи мишката – разгледай салона</span>
        <span className="pointer-fine:hidden">↔ Плъзни – разгледай салона</span>
      </div>
    </section>
  );
}

/**
 * Touch screens: the photo is wider than the screen; a sideways swipe slides it (with a little
 * momentum) and it stays where it is left. A mostly vertical swipe scrolls the page as usual.
 * The headline never moves. Before the first touch the photo glides slowly to hint that it can move.
 */
function touchCamera(section: HTMLElement, cam: HTMLElement) {
  const reduced = prefersReducedMotion();
  let range = 0; // px the photo can slide each way before its edge shows
  let x = 0; // current offset, -range..range
  let target = 0;
  let velocity = 0;
  let touched = false;
  let raf = 0;
  const measure = () => {
    range = Math.max(0, (cam.offsetWidth - window.innerWidth) / 2 - 2);
    target = Math.max(-range, Math.min(range, target));
  };

  let startX = 0, startY = 0, lastX = 0, lastT = 0;
  let axis: "x" | "y" | null = null;
  const onStart = (e: TouchEvent) => {
    const t = e.touches[0];
    startX = lastX = t.clientX;
    startY = t.clientY;
    lastT = performance.now();
    axis = null;
    velocity = 0;
    touched = true;
    target = x;
  };
  const onMove = (e: TouchEvent) => {
    const t = e.touches[0];
    const dx = t.clientX - startX, dy = t.clientY - startY;
    if (!axis && Math.hypot(dx, dy) > 8) axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (axis !== "x") return; // vertical: let the page scroll
    e.preventDefault(); // horizontal: keep the page still while the photo slides
    const now = performance.now();
    const step = t.clientX - lastX;
    velocity = (step / Math.max(1, now - lastT)) * 16; // px per frame
    lastX = t.clientX;
    lastT = now;
    target = Math.max(-range, Math.min(range, target + step));
  };
  const onEnd = () => {
    if (axis !== "x") velocity = 0;
    axis = null;
  };

  const loop = (t: number) => {
    if (!touched && !reduced) target = Math.sin(t / 3600) * range * 0.35;
    else if (Math.abs(velocity) > 0.1 && axis === null) {
      target = Math.max(-range, Math.min(range, target + velocity));
      velocity *= 0.92;
    }
    x += (target - x) * (reduced ? 1 : 0.18);
    cam.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    raf = requestAnimationFrame(loop);
  };

  measure();
  window.addEventListener("resize", measure);
  section.addEventListener("touchstart", onStart, { passive: true });
  section.addEventListener("touchmove", onMove, { passive: false });
  section.addEventListener("touchend", onEnd);
  section.addEventListener("touchcancel", onEnd);
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", measure);
    section.removeEventListener("touchstart", onStart);
    section.removeEventListener("touchmove", onMove);
    section.removeEventListener("touchend", onEnd);
    section.removeEventListener("touchcancel", onEnd);
  };
}
