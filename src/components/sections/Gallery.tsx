"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { gallery } from "@/content/site";

const shapes: Record<(typeof gallery)[number]["shape"], string> = {
  arch: "aspect-[3/4] rounded-t-[300px] rounded-b-2xl",
  square: "aspect-square rounded-2xl",
  circle: "aspect-square rounded-full",
  tall: "aspect-[3/4] rounded-2xl",
  archDown: "aspect-[3/4] rounded-t-2xl rounded-b-[300px]",
};
const tones = ["#d2bda5", "#c9ae94", "#8c5f4b", "#d2bda5", "#c9ae94", "#e3d5c3"];

/** Three columns drifting at different speeds; each picture is unmasked as it enters. */
export function Gallery() {
  const root = useRef<HTMLElement>(null);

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

  const columns = [gallery.slice(0, 2), gallery.slice(2, 4), gallery.slice(4, 6)];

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
              className={`flex flex-col gap-4 md:gap-5 ${ci === 1 ? "g-col-down md:pt-36" : "g-col-up"} ${ci === 2 ? "md:pt-16" : ""}`}
            >
              {col.map((item, i) => (
                <figure
                  key={item.alt}
                  data-cursor="Виж"
                  className={`g-item relative overflow-hidden ${shapes[item.shape]}`}
                  style={{ background: tones[(ci * 2 + i) % tones.length] }}
                >
                  {item.src ? (
                    <Image src={item.src} alt={item.alt} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover transition-transform duration-700 ease-out-expo hover:scale-105" />
                  ) : (
                    <figcaption className="flex h-full items-center justify-center text-sm text-espresso/60">{item.alt}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
