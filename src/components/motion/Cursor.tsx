"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Terracotta dot that trails the mouse. Over any element with `data-cursor="Label"`
 * it grows into a circle showing the label. Elements with `data-magnetic` pull toward it.
 * Desktop (fine pointer) only.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    document.documentElement.classList.add("has-custom-cursor");

    let mx = -100, my = -100, cx = -100, cy = -100, raf = 0;
    let magnet: HTMLElement | null = null;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const target = e.target as Element | null;
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      setLabel(labelled?.dataset.cursor ?? "");

      const m = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (magnet && magnet !== m) magnet.style.transform = "";
      magnet = m;
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.35;
        const dy = (e.clientY - r.top - r.height / 2) * 0.35;
        m.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    };

    const loop = () => {
      cx += (mx - cx) * 0.2;
      cy += (my - cy) * 0.2;
      if (ref.current) ref.current.style.transform = `translate(${cx}px, ${cy}px)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove);
    loop();
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  const big = label !== "";

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[90] hidden pointer-fine:block">
      <div
        className="flex items-center justify-center rounded-full bg-terra text-[13px] font-bold tracking-wide text-cashmere transition-all duration-300 ease-out-expo"
        style={{
          width: big ? 96 : 14,
          height: big ? 96 : 14,
          marginLeft: big ? -48 : -7,
          marginTop: big ? -48 : -7,
        }}
      >
        {big ? label : null}
      </div>
    </div>
  );
}
