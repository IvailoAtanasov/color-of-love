"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { team } from "@/content/site";

const placeholderTones = ["#c98b6e", "#cdb49b", "#d9a98f", "#b89a80"];

/** Giant names; hovering one shows that person's portrait trailing the cursor. */
export function Team() {
  const [active, setActive] = useState(-1);
  const preview = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let mx = 0, my = 0, px = 0, py = 0, raf = 0;
    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    const loop = () => {
      px += (mx - px) * 0.09;
      py += (my - py) * 0.09;
      if (preview.current)
        preview.current.style.transform = `translate(${px - 150}px, ${py - 200}px) rotate(${(mx - px) * 0.05}deg)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="team" data-nav-theme="light" className="mx-auto max-w-[1240px] px-6 pb-40 pt-10 sm:px-8">
      <p className="eyebrow mb-10 text-cocoa">(03) Екип</p>
      <ul className="border-t border-espresso/25" onMouseLeave={() => setActive(-1)}>
        {team.map((m, i) => (
          <li key={m.name}>
            <a
              href="#contact"
              data-cursor="Запиши"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(-1)}
              className="flex flex-wrap items-baseline justify-between gap-3 border-b border-espresso/25 py-6 transition-[color,padding] duration-500 ease-out-expo hover:pl-10 hover:text-mocha"
            >
              <span className="font-display text-[clamp(44px,7vw,110px)] leading-none tracking-[-0.02em]">{m.name}</span>
              <span className="eyebrow text-cocoa">{m.role}</span>
            </a>
          </li>
        ))}
      </ul>

      <div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[400px] w-[300px] transition-opacity duration-400 md:block"
        style={{ opacity: active >= 0 ? 1 : 0 }}
      >
        {team.map((m, i) => (
          <div
            key={m.name}
            className="absolute inset-0 overflow-hidden rounded-t-[160px] rounded-b-2xl transition-[opacity,transform] duration-600 ease-out-expo"
            style={{
              opacity: active === i ? 1 : 0,
              transform: `scale(${active === i ? 1 : 1.15})`,
              background: placeholderTones[i % placeholderTones.length],
            }}
          >
            {m.photo ? (
              <Image src={m.photo} alt="" fill sizes="300px" className="object-cover" />
            ) : (
              <span className="flex h-full items-center justify-center font-display text-7xl italic text-espresso/40">
                {m.name.replace(/[[\]]/g, "").charAt(0)}
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
