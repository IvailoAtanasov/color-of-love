"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { bookingPolicy, services } from "@/content/site";
import { trackBookingClick } from "@/lib/analytics";

/** Event the Свободни часове section listens to, so "Запази час" on a card preselects that service. */
export const SELECT_SERVICE_EVENT = "col:select-service";

const STEP = 17; // degrees between neighbouring cards
const SPAN = STEP * services.length;
const TILT = 4; // the ring leans back slightly, like the cards stand on a floor
const EDGE = 0.2; // desktop: the outer 20% of the ring's width on each side turns it; the middle stands still
const MAX_SPEED = 0.7; // degrees per frame with the mouse at the very edge (~ one card every 0.4 s)

type Geometry = { R: number; W: number; H: number };
const DESKTOP: Geometry = { R: 1400, W: 360, H: 560 };
// R must exceed (W/2)·sin(STEP)/(1−cos(STEP)) ≈ 3.34·W, or the neighbours cut through the front card.
const MOBILE: Geometry = { R: 1150, W: 300, H: 540 };

/**
 * Услуги: glass menu cards on a 3D ring in front of the reception desk, one card per menu section.
 * Desktop: the ring turns while the mouse is near the left or right edge of the ring (faster closer to the
 * edge) and stands still in the middle; it drifts slowly when the mouse is outside the section. A card under
 * the mouse stops the ring and grows until the mouse leaves it.
 * Touch: swipe sideways, the ring snaps to the nearest card. Arrows work everywhere.
 * The section is exactly one screen tall; the ring scales to whatever space is left under the heading.
 */
export function Services() {
  const waveId = useId().replace(/:/g, "");
  const section = useRef<HTMLElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  // px/py: last mouse position (present = the mouse is in the window).
  // held: index of the card under the mouse (-1 = none); while held the ring stands still at holdRot.
  const motion = useRef({
    base: 0,
    rot: 0,
    px: 0,
    py: 0,
    present: false,
    dirty: true,
    held: -1,
    holdRot: 0,
    releaseAt: 0,
  });
  const [policyOpen, setPolicyOpen] = useState(false);

  const turn = (dir: 1 | -1) => {
    const m = motion.current;
    m.base = Math.round(m.base / STEP) * STEP - dir * STEP;
    m.dirty = true;
  };

  /** Bring card i to the front (used when a card's link gets keyboard focus). */
  const face = (i: number) => {
    const m = motion.current;
    const current = Math.round(-m.base / STEP);
    const n = services.length;
    const delta = ((((i - current) % n) + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
    m.base -= delta * STEP;
    m.dirty = true;
  };

  useEffect(() => {
    const sec = section.current!;
    const box = area.current!;
    const m = motion.current;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let geo = DESKTOP;
    let raf = 0;
    let visible = false;

    // ---- layout: pick geometry by width, scale the ring into the free space ----
    const layout = () => {
      geo = box.clientWidth < 640 ? MOBILE : DESKTOP;
      const drop = geo.R * Math.sin((TILT * Math.PI) / 180); // the tilt lowers the front card by this much
      const s = Math.max(
        0.45,
        Math.min(1, (box.clientHeight - 24) / (geo.H + 40), (box.clientWidth * 0.86) / geo.W)
      );
      const st = stage.current!;
      st.style.setProperty("--card-w", `${geo.W}px`);
      st.style.setProperty("--card-h", `${geo.H}px`);
      st.style.transform = `translate3d(0, ${(box.clientHeight / 2 - drop * s).toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      st.style.setProperty("--floor-y", `${(drop + geo.H / 2).toFixed(1)}px`);
      ring.current!.style.transform = `translateZ(${-geo.R}px) rotateX(${-TILT}deg)`;
      m.dirty = true;
    };

    // ---- per-frame: place every card on the arc ----
    const lit = new Array(services.length).fill(-1);
    const grow = new Array(services.length).fill(0); // 0..1, eases towards 1 for the held card
    let last = performance.now();
    const frame = () => {
      raf = 0;
      if (!visible) return;
      const now = performance.now();
      const dt = Math.min(now - last, 50) / (1000 / 60); // in 60 fps frames, so speed is the same on any screen
      last = now;
      const fine = finePointer.matches;
      const sr = sec.getBoundingClientRect();
      const br = box.getBoundingClientRect();
      const inSection = fine && m.present && m.py >= sr.top && m.py <= sr.bottom;
      const inRing = inSection && m.py >= br.top && m.py <= br.bottom;

      // Hold: hit-test every frame (not hover events), so a card that slides under a still mouse is caught too.
      // Done before this frame's style writes, while layout is still clean.
      const hitEl = inSection ? document.elementFromPoint(m.px, m.py)?.closest(".svc-card") : null;
      const hit = hitEl ? cards.current.indexOf(hitEl as HTMLElement) : -1;
      if (hit >= 0) {
        m.releaseAt = 0;
        if (m.held < 0) m.holdRot = m.rot;
        m.held = hit;
      } else if (m.held >= 0) {
        // Short grace period, so brushing past a card's edge does not restart the ring.
        if (!m.releaseAt) m.releaseAt = now + 250;
        else if (now >= m.releaseAt) {
          m.held = -1;
          m.releaseAt = 0;
          m.base = m.rot; // resume from where the ring stands
        }
      }
      const holding = m.held >= 0;

      // Steering: only in the outer EDGE of the ring's width, speed rising towards the edge.
      let steer = 0;
      if (!holding && inRing) {
        const x = (m.px - br.left) / br.width;
        if (x < EDGE) steer = MAX_SPEED * ((EDGE - x) / EDGE) ** 2;
        else if (x > 1 - EDGE) steer = -MAX_SPEED * ((x - (1 - EDGE)) / EDGE) ** 2;
        m.base += steer * dt;
      }
      const drift = fine && !inSection && !holding && !reduced.matches;
      if (drift) m.base -= 0.06 * dt;
      const target = holding ? m.holdRot : m.base;
      const delta = target - m.rot;
      const ease = (k: number) => (reduced.matches ? 1 : 1 - Math.pow(1 - k, dt)); // per-frame k, frame-rate independent
      let growing = false;
      grow.forEach((g, i) => {
        const want = i === m.held ? 1 : 0;
        if (Math.abs(want - g) > 0.002) {
          grow[i] = g + (want - g) * ease(0.18);
          growing = true;
        } else grow[i] = want;
      });
      if (Math.abs(delta) > 0.01 || m.dirty || drift || steer !== 0 || growing) {
        m.rot += delta * ease(0.07);
        m.dirty = false;
        cards.current.forEach((el, i) => {
          if (!el) return;
          const a = ((((i * STEP + m.rot) % SPAN) + SPAN * 1.5) % SPAN) - SPAN / 2;
          const d = Math.cos((a * Math.PI) / 180);
          const shown = Math.abs(a) < 50;
          const g = grow[i];
          // The held card grows in its own plane at full brightness, anchored on its bottom row, so the
          // "Научи повече" / "Запази час" links do not move away from the mouse; the card only gains area
          // upwards and sideways, so the mouse stays inside wherever it entered. No extra translateZ: on an
          // angled side card that would slide it sideways, out from under the mouse.
          const py = geo.H / 2 - 30;
          el.style.transform =
            g > 0
              ? `rotateY(${a.toFixed(2)}deg) translateZ(${geo.R}px) translateY(${py}px) scale(${(1 + 0.08 * g).toFixed(4)}) translateY(${-py}px)`
              : `rotateY(${a.toFixed(2)}deg) translateZ(${geo.R}px)`;
          const op = 0.2 + 0.8 * Math.pow(Math.max(0, d), 1.4);
          el.style.opacity = shown ? (op + (1 - op) * g).toFixed(3) : "0";
          el.style.visibility = shown ? "visible" : "hidden";
          const dim = 0.55 + 0.45 * Math.max(0, d);
          el.style.setProperty("--dim", (dim + (1 - dim) * g).toFixed(3));
          el.style.zIndex = g > 0 ? "1" : "";
          const front = Math.abs(a) < STEP / 2 ? 1 : Math.abs(a) < 26 ? 0 : -1;
          if (front !== lit[i]) {
            lit[i] = front;
            el.classList.toggle("is-front", front === 1);
            el.style.pointerEvents = front >= 0 ? "auto" : "none";
          }
        });
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    // ---- desktop mouse ----
    const onMouse = (e: MouseEvent) => {
      m.px = e.clientX;
      m.py = e.clientY;
      m.present = true;
    };
    // Mouse left the window (or the tab lost focus): stop steering, or the ring would spin on its own.
    const onGone = () => {
      m.present = false;
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) onGone();
    };

    // ---- touch / pen swipe ----
    let dragX: number | null = null;
    let dragBase = 0;
    let dragStart = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      dragX = e.clientX;
      dragBase = m.base;
      dragStart = performance.now();
    };
    const onMove = (e: PointerEvent) => {
      if (dragX === null) return;
      const perCard = Math.min(box.clientWidth * 0.7, geo.W);
      m.base = dragBase + ((e.clientX - dragX) / perCard) * STEP;
      m.dirty = true;
    };
    const onUp = (e: PointerEvent) => {
      if (dragX === null) return;
      const dx = e.clientX - dragX;
      const fast = performance.now() - dragStart < 250 && Math.abs(dx) > 30;
      let snapped = Math.round(m.base / STEP) * STEP;
      if (fast && snapped === Math.round(dragBase / STEP) * STEP) snapped += Math.sign(dx) * STEP; // a flick moves one card
      m.base = snapped;
      m.dirty = true;
      dragX = null;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    const ro = new ResizeObserver(layout);

    layout();
    io.observe(sec);
    ro.observe(box);
    window.addEventListener("mousemove", onMouse, { passive: true });
    document.addEventListener("mouseout", onOut);
    window.addEventListener("blur", onGone);
    box.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("mousemove", onMouse);
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("blur", onGone);
      box.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <section
      id="services"
      ref={section}
      data-nav-theme="dark"
      aria-labelledby="services-title"
      className="relative flex h-svh min-h-[600px] flex-col overflow-hidden bg-[radial-gradient(ellipse_60%_80%_at_50%_45%,#4a3428_0%,#2e2019_60%,#1e140f_100%)] text-cashmere"
    >
      {/* Reception desk, centred behind the front card */}
      <Image
        src="/images/reception.jpg"
        alt=""
        width={1360}
        height={1200}
        sizes="(max-width: 640px) 160vw, 75vw"
        className="svc-room pointer-events-none absolute left-1/2 top-16 h-full w-auto max-w-none sm:top-24"
      />

      {/* Static beige wave: the divider between the first screen and this one */}
      <svg
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[64px] w-full drop-shadow-[0_10px_18px_rgba(20,12,8,0.45)] sm:h-[110px] lg:h-[150px]"
      >
        <defs>
          <linearGradient id={`${waveId}a`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#E3D5C3" />
            <stop offset=".45" stopColor="#F3ECE2" />
            <stop offset="1" stopColor="#E6D8C7" />
          </linearGradient>
          <linearGradient id={`${waveId}b`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#D9C6B0" />
            <stop offset=".5" stopColor="#E9DDCD" />
            <stop offset="1" stopColor="#C9AE94" />
          </linearGradient>
        </defs>
        <path d="M0 0H1440V84C1270 150 1110 60 900 96C690 132 560 176 360 142C210 116 100 150 0 172Z" fill={`url(#${waveId}b)`} />
        <path d="M0 0H1440V52C1250 120 1080 28 880 70C680 112 540 150 350 116C200 90 90 120 0 140Z" fill={`url(#${waveId}a)`} />
        <path d="M0 140C90 120 200 90 350 116C540 150 680 112 880 70C1080 28 1250 120 1440 52" fill="none" stroke="#FFF8EE" strokeOpacity=".7" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>

      {/* Heading, controls and the deposit policy */}
      <div className="relative z-20 flex shrink-0 items-start justify-between gap-8 px-5 pt-[92px] sm:px-[6vw] sm:pt-[132px] lg:pt-[150px]">
        <div className="max-w-[460px]">
          <p className="eyebrow flex items-center gap-3.5 text-latte">
            (01) Услуги <span aria-hidden="true" className="h-px w-[70px] bg-latte" />
          </p>
          <h2
            id="services-title"
            className="mt-3 font-display text-[clamp(34px,9vw,48px)] font-medium leading-[0.92] tracking-[-0.02em] text-[#f5ede3] sm:mt-[18px] sm:text-[clamp(48px,5vw,76px)]"
          >
            Избери своя <br className="hidden sm:block" />
            <em className="text-[#e8b08f]">ритуал</em>
          </h2>
          <div className="mt-4 flex items-center gap-3 sm:mt-5">
            <button type="button" onClick={() => turn(-1)} aria-label="Предишна услуга" className="svc-arrow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
            <button type="button" onClick={() => turn(1)} aria-label="Следваща услуга" className="svc-arrow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
            <span className="ml-1.5 hidden text-sm text-latte pointer-fine:inline">или доближи мишката до края</span>
            <span className="ml-1.5 text-sm text-latte max-[379px]:hidden pointer-fine:hidden">или плъзни</span>
            <button
              type="button"
              aria-expanded={policyOpen}
              aria-controls="booking-policy"
              onClick={() => setPolicyOpen((v) => !v)}
              className="ml-auto whitespace-nowrap rounded-full border border-cashmere/30 px-3.5 py-2 text-xs uppercase tracking-[0.15em] text-cashmere lg:hidden"
            >
              Депозит {policyOpen ? "×" : "ⓘ"}
            </button>
          </div>
        </div>

        <div
          id="booking-policy"
          className={`${policyOpen ? "block" : "hidden"} absolute inset-x-5 top-full z-30 mt-3 max-w-[420px] rounded-2xl border border-cashmere/20 bg-roast/90 p-4 backdrop-blur-md sm:inset-x-auto sm:right-[6vw] lg:static lg:mt-4 lg:block lg:max-w-[290px] lg:bg-roast/60 lg:px-5`}
        >
          <p className="text-xs leading-relaxed text-latte">
            <strong className="text-cashmere">{bookingPolicy.title}</strong> {bookingPolicy.text}
          </p>
        </div>
      </div>

      {/* The 3D ring */}
      <div ref={area} className="svc-area relative z-0 min-h-0 flex-1 touch-pan-y select-none">
        <div ref={stage} className="svc-stage">
          <div aria-hidden="true" className="svc-floor" />
          <div ref={ring} className="svc-ring">
            {services.map((s, i) => (
              <article
                key={s.id}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                aria-labelledby={`svc-${s.id}`}
                className="svc-card"
                style={{ transform: `rotateY(${i * STEP}deg) translateZ(${DESKTOP.R}px)`, opacity: 0 }}
              >
                <header className="flex items-center gap-3.5 border-b border-cashmere/20 pb-3.5">
                  <svg width="42" height="42" viewBox="0 0 48 48" fill="none" stroke="#E8B08F" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 drop-shadow-[0_0_10px_rgba(217,148,111,0.5)]">
                    <path d={s.icon} />
                  </svg>
                  <div className="min-w-0">
                    <h3 id={`svc-${s.id}`} className="font-display text-[26px] font-semibold leading-[1.05] sm:text-[28px]">
                      {s.title}
                    </h3>
                    {s.subtitle && <p className="mt-0.5 text-xs text-latte">{s.subtitle}</p>}
                  </div>
                </header>
                <div aria-hidden="true" className="flex justify-end text-[10px] uppercase tracking-[0.2em] text-sand">
                  <span className="w-16 text-right">Цена</span>
                  <span className="w-[66px] text-right">Време</span>
                </div>
                <ul>
                  {s.items.map((it) => (
                    <li key={it.name} className="svc-row">
                      <span className="min-w-0 flex-1">{it.name}</span>
                      <span className="min-w-14 shrink-0 text-right font-bold text-[#f0c3a6]">{it.price}</span>
                      <span className="w-[66px] shrink-0 text-right text-latte">{it.time ?? ""}</span>
                    </li>
                  ))}
                </ul>
                {s.note && <p className="text-[11.5px] leading-[1.45] text-latte">{s.note}</p>}
                <div className="mt-auto flex items-center gap-4 border-t border-cashmere/20 pt-3.5">
                  {s.details && (
                    <a
                      href={`/uslugi/${s.details.slug}`}
                      onFocus={() => face(i)}
                      className="whitespace-nowrap text-[12px] text-[#f0c3a6] underline decoration-[#f0c3a6]/40 underline-offset-4 hover:decoration-[#f0c3a6]"
                    >
                      Научи повече<span className="sr-only"> за {s.title}</span>
                    </a>
                  )}
                  <a
                    href="#chasove"
                    onFocus={() => face(i)}
                    onClick={() => {
                      trackBookingClick(`services_${s.id}`);
                      window.dispatchEvent(new CustomEvent(SELECT_SERVICE_EVENT, { detail: s.title }));
                    }}
                    className={`${s.details ? "justify-end gap-3" : "justify-between"} flex flex-1 items-center text-[11px] uppercase tracking-[0.25em] text-cashmere`}
                  >
                    Запази час
                    <span className="sr-only"> – {s.title}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E8B08F" strokeWidth="1.6" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
