"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { galleryCategories, type GalleryCategory, type GalleryShape } from "@/content/gallery";
import { GalleryViewer } from "./GalleryViewer";

const shapes: Record<GalleryShape, string> = {
  arch: "aspect-[3/4] rounded-t-[300px] rounded-b-2xl",
  square: "aspect-square rounded-2xl",
  tall: "aspect-[3/5] rounded-full",
  archDown: "aspect-[3/4] rounded-t-2xl rounded-b-[300px]",
};

/** Round bottoms (pill, upside-down arch) need the caption higher so the curve does not cut it. */
const captionPad: Record<GalleryShape, string> = {
  arch: "pb-6 sm:pb-8",
  square: "pb-6 sm:pb-8",
  tall: "pb-14 sm:pb-24",
  archDown: "pb-12 sm:pb-20",
};

/** Where the two photos behind a cover go: fanned out on hover, a small peek on touch screens. */
const fan = [
  "group-hover:-translate-x-[9%] group-hover:-rotate-[7deg] group-focus-within:-translate-x-[9%] group-focus-within:-rotate-[7deg] pointer-coarse:-translate-x-[3%] pointer-coarse:-rotate-[3deg]",
  "group-hover:translate-x-[9%] group-hover:rotate-[6deg] group-focus-within:translate-x-[9%] group-focus-within:rotate-[6deg] pointer-coarse:translate-x-[3%] pointer-coarse:rotate-[2.5deg]",
];

const photoCount = (n: number) => `${n} ${n === 1 ? "снимка" : "снимки"}`;

/**
 * One cover per category in three columns drifting at different speeds; each cover is
 * unmasked as it enters. Clicking a cover opens that category's photos in a full-screen slider.
 */
export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<GalleryCategory | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".g-item").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(100% 0 0 0)" },
            { clipPath: "inset(0% 0 0 0)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 55%", scrub: true } }
          );
        });
      });
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
        gsap.to(".g-col-up", { y: -120, ease: "none", scrollTrigger: st });
        gsap.fromTo(".g-col-down", { y: -120 }, { y: 60, ease: "none", scrollTrigger: { ...st } });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  // Left column: first two; middle: the third; right: the last two (side by side on phones).
  const columns = [galleryCategories.slice(0, 2), galleryCategories.slice(2, 3), galleryCategories.slice(3)];

  return (
    <section id="gallery" ref={root} data-nav-theme="light" className="px-6 pb-32 pt-40 sm:px-8">
      <div className="mx-auto max-w-[1320px]">
        <p className="eyebrow mb-6 text-center text-cocoa">(04) Галерия</p>
        <h2 className="mb-20 text-center font-display text-[clamp(56px,9vw,150px)] font-medium leading-[0.9] tracking-[-0.03em]">
          Резултатите
          <br />
          <em className="text-mocha">говорят</em>
        </h2>
        <div className="grid grid-cols-2 items-start gap-4 md:grid-cols-3 md:gap-5">
          {columns.map((col, ci) => (
            <div
              key={ci}
              className={`relative flex flex-col gap-4 has-[:hover]:z-10 md:gap-5 ${ci === 1 ? "g-col-down md:pt-36" : "g-col-up"} ${
                ci === 2 ? "max-md:col-span-2 max-md:grid max-md:grid-cols-2 md:pt-16" : ""
              }`}
            >
              {col.map((cat) => (
                <div key={cat.id} className="group relative">
                  {/* The next photos of the category, stacked behind the cover: they fan out on hover
                      (and peek out a little on touch screens) to show there is more inside. */}
                  {cat.photos.slice(1, 3).map((p, k) => (
                    <div
                      key={p.src}
                      aria-hidden="true"
                      className={`g-item pointer-events-none absolute inset-0 origin-bottom overflow-hidden bg-latte opacity-0 shadow-[0_20px_40px_-12px_rgba(46,32,25,0.45)] transition-[opacity,transform] duration-700 ease-out-expo group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100 ${shapes[cat.shape]} ${fan[k]}`}
                    >
                      <Image src={p.src} alt="" fill sizes="(min-width: 768px) 20vw, 30vw" className="object-cover" />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setOpen(cat)}
                    data-cursor="Виж"
                    aria-label={`${cat.label} – виж ${photoCount(cat.photos.length)}`}
                    className={`g-item relative block w-full overflow-hidden bg-latte text-left shadow-[0_24px_50px_-20px_rgba(46,32,25,0)] transition-shadow duration-700 group-hover:shadow-[0_24px_50px_-20px_rgba(46,32,25,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terra ${shapes[cat.shape]}`}
                  >
                    <Image
                      src={cat.cover.src}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                    />
                    <span className={`absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 bg-linear-to-t from-espresso/75 via-espresso/30 to-transparent px-6 pt-16 text-center text-cashmere ${captionPad[cat.shape]}`}>
                      <span className="font-display text-xl italic leading-tight text-balance sm:text-3xl xl:text-4xl">{cat.label}</span>
                      <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-cashmere/85 sm:text-xs">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <rect x="7" y="7" width="13" height="13" rx="2" />
                          <path d="M4 16V6a2 2 0 0 1 2-2h10" />
                        </svg>
                        {photoCount(cat.photos.length)}
                        <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-500 ease-out-expo group-hover:max-w-[8em] group-hover:opacity-100">
                          · виж всички
                        </span>
                      </span>
                    </span>
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      {open && <GalleryViewer category={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
