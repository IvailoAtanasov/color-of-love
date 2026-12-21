"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { setPageScroll } from "@/components/motion/SmoothScroll";
import type { GalleryCategory } from "@/content/gallery";

/**
 * Full-screen slider for one gallery category. Swipe, the arrow buttons or the ← → keys
 * move between photos; Esc, the × button or a click on the dark background closes it.
 */
export function GalleryViewer({ category, onClose }: { category: GalleryCategory; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const total = category.photos.length;

  const goTo = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const next = (i + total) % total;
      el.scrollTo({ left: next * el.clientWidth, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    },
    [total]
  );

  // Open: stop page scrolling, fade in, focus the close button. Close: undo all that.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    setPageScroll(false);
    closeBtn.current?.focus({ preventScroll: true });
    if (!prefersReducedMotion() && root.current) {
      gsap.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" });
      gsap.fromTo(track.current, { y: 40, scale: 0.97 }, { y: 0, scale: 1, duration: 0.7, ease: "expo.out" });
    }
    return () => {
      setPageScroll(true);
      opener?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") goTo(index + 1);
      else if (e.key === "ArrowLeft") goTo(index - 1);
      else if (e.key === "Tab" && root.current) {
        // Keep keyboard focus inside the dialog.
        const items = root.current.querySelectorAll<HTMLElement>("button");
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, index, onClose]);

  // Keep the active thumbnail in view.
  useEffect(() => {
    const t = thumbs.current?.children[index] as HTMLElement | undefined;
    t?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  const onScroll = () => {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const arrow = "hidden h-14 w-14 flex-none place-items-center rounded-full border border-cashmere/30 text-cashmere transition-colors hover:bg-cashmere/15 focus-visible:outline-2 focus-visible:outline-terra-light sm:grid";

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${category.label} – галерия`}
      data-lenis-prevent
      className="fixed inset-0 z-[80] flex flex-col bg-roast/95 text-cashmere backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5">
        <h3 className="font-display text-3xl italic text-terra-light sm:text-4xl">{category.label}</h3>
        <p aria-live="polite" className="text-sm tracking-[0.2em] [font-variant-numeric:tabular-nums]">
          {index + 1} / {total}
        </p>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label="Затвори галерията"
          className="grid h-12 w-12 place-items-center rounded-full border border-cashmere/30 transition-colors hover:bg-cashmere/15 focus-visible:outline-2 focus-visible:outline-terra-light"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 items-center gap-4 sm:px-6" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <button type="button" onClick={() => goTo(index - 1)} aria-label="Предишна снимка" className={arrow}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div
          ref={track}
          onScroll={onScroll}
          className="flex h-full min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {category.photos.map((p, i) => (
            <div key={p.src} className="relative h-full w-full flex-none snap-center snap-always">
              <Image
                src={p.src}
                alt={`${category.label} – снимка ${i + 1} от ${total}`}
                fill
                sizes="(min-width: 640px) 85vw, 100vw"
                priority={i === 0}
                loading={i === 0 ? undefined : Math.abs(i - index) <= 1 ? "eager" : "lazy"}
                className="object-contain p-2 sm:p-0"
              />
            </div>
          ))}
        </div>
        <button type="button" onClick={() => goTo(index + 1)} aria-label="Следваща снимка" className={arrow}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      <div ref={thumbs} className="flex gap-2 overflow-x-auto px-5 py-4 [scrollbar-width:none] sm:justify-center sm:px-8 [&::-webkit-scrollbar]:hidden">
        {category.photos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Снимка ${i + 1}`}
            aria-current={i === index ? "true" : undefined}
            className={`relative h-16 w-12 flex-none overflow-hidden rounded-lg transition-opacity focus-visible:outline-2 focus-visible:outline-terra-light sm:h-20 sm:w-16 ${i === index ? "opacity-100 ring-2 ring-terra-light" : "opacity-45 hover:opacity-80"}`}
          >
            <Image src={p.src} alt="" fill sizes="64px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>,
    document.body
  );
}
