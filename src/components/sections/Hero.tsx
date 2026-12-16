"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useIntro } from "@/components/motion/IntroProvider";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { site } from "@/content/site";

const lines = ["Красотата", "не е рутина.", "Тя е ритуал."];

/**
 * Full-screen salon. The mouse steers a "camera" (pan + slight 3D tilt) around the room.
 * On touch screens the photo is shown at full width and a sideways swipe or tilting the phone
 * pans across it. When idle the camera drifts on its own.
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
    const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    let mx = 0, my = 0, nx = 0, ny = 0, last = 0, raf = 0;
    // Touch only: how far the wide photo can slide sideways before its edge shows.
    let range = 0;
    const measure = () => {
      const box = cam.current?.getBoundingClientRect();
      range = box ? Math.max(0, (box.width - window.innerWidth) / 2 - 4) : 0;
    };

    const onMove = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      last = performance.now();
    };

    // Phones: drag sideways to look around the salon (vertical swipes still scroll the page)…
    let dragX: number | null = null, dragFrom = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      dragX = e.clientX;
      dragFrom = mx;
      void askTilt();
    };
    const onDrag = (e: PointerEvent) => {
      if (dragX === null || !range) return;
      mx = Math.max(-1, Math.min(1, dragFrom - (e.clientX - dragX) / range));
      last = performance.now();
    };
    const onUp = () => {
      dragX = null;
    };
    // …or tilt the phone.
    let tiltBase: number | null = null;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null || dragX !== null) return;
      if (tiltBase === null) tiltBase = e.beta;
      mx = Math.max(-1, Math.min(1, e.gamma / 22));
      my = Math.max(-1, Math.min(1, (e.beta - tiltBase) / 25));
      last = performance.now();
    };
    let tiltAsked = false;
    const askTilt = async () => {
      if (tiltAsked) return;
      tiltAsked = true;
      // iOS asks for permission, and only from a tap.
      const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
      try {
        if (DOE?.requestPermission && (await DOE.requestPermission()) !== "granted") return;
        window.addEventListener("deviceorientation", onTilt);
      } catch {
        /* no gyroscope or permission refused: dragging still works */
      }
    };

    const loop = (t: number) => {
      const idle = t - last > (touch ? 4000 : 2500);
      const tx = idle ? Math.sin(t / 3200) * 0.6 : mx;
      const ty = idle ? Math.cos(t / 4100) * 0.35 : my;
      nx += (tx - nx) * (touch ? 0.08 : 0.05);
      ny += (ty - ny) * 0.05;
      if (cam.current)
        cam.current.style.transform = touch
          ? `translate3d(${(-nx * range).toFixed(1)}px, ${(-ny * 18).toFixed(1)}px, 0) rotateY(${(nx * 3).toFixed(2)}deg)`
          : `translate3d(${-nx * 45}px, ${-ny * 28}px, 0) rotateY(${nx * 4}deg) rotateX(${-ny * 3}deg) scale(1.08)`;
      if (ui.current) ui.current.style.transform = `translate3d(${nx * (touch ? 8 : 14)}px, ${ny * 10}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    const sec = root.current!;
    if (touch) {
      measure();
      window.addEventListener("resize", measure);
      sec.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onDrag, { passive: true });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      // Android gives tilt without asking; iOS waits for the first tap (askTilt).
      const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: unknown } | undefined;
      if (DOE && !DOE.requestPermission) {
        tiltAsked = true;
        window.addEventListener("deviceorientation", onTilt);
      }
    } else {
      window.addEventListener("mousemove", onMove);
    }
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", measure);
      sec.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onDrag);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("deviceorientation", onTilt);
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
