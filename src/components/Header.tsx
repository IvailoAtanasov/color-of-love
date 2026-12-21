"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";

/**
 * Transparent header: white logo/links over dark sections (data-nav-theme="dark"),
 * colour logo and brown links over light ones. Burger menu below md.
 */
/** `base` is prefixed to the "#section" links: "" on the home page, "/" on other pages. */
export function Header({ base = "" }: { base?: string }) {
  const [dark, setDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const probe = 60;
      const sections = document.querySelectorAll<HTMLElement>("[data-nav-theme]");
      let theme = "light";
      sections.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) theme = el.dataset.navTheme ?? "light";
      });
      setDark(theme === "dark");
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const light = dark || menuOpen;
  const linkColor = light ? "text-white [text-shadow:0_1px_14px_rgba(0,0,0,.45)]" : "text-espresso";

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        aria-label="Основна навигация"
        className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5"
      >
        <a href={`${base}#home`} data-cursor="↑" aria-label={`${site.name} – начало`} className="relative block h-16 w-[66px] sm:h-[84px] sm:w-[87px]">
          <Image
            src="/brand/logo-light.png"
            alt={site.name}
            fill
            sizes="87px"
            priority
            className="object-contain transition-opacity duration-400 [filter:brightness(0)_invert(1)_drop-shadow(0_1px_10px_rgba(0,0,0,.4))]"
            style={{ opacity: light ? 1 : 0 }}
          />
          <Image
            src="/brand/logo-color.png"
            alt=""
            fill
            sizes="87px"
            className="object-contain transition-opacity duration-400"
            style={{ opacity: light ? 0 : 1 }}
          />
        </a>

        <ul className="hidden items-center gap-7 text-[13px] font-bold uppercase tracking-[0.15em] md:flex">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={`${base}${item.href}`} className={`link-underline transition-colors duration-400 ${linkColor}`}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Затвори менюто" : "Отвори менюто"}
          className={`flex h-12 w-12 flex-col items-center justify-center gap-1.5 md:hidden ${light ? "text-white" : "text-espresso"}`}
        >
          <span className={`block h-px w-7 bg-current transition-transform ${menuOpen ? "translate-y-[3.5px] rotate-45" : ""}`} />
          <span className={`block h-px w-7 bg-current transition-transform ${menuOpen ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={`fixed inset-0 -z-10 flex flex-col justify-center gap-2 bg-espresso px-8 transition-[clip-path] duration-700 ease-in-out-expo md:hidden ${
          menuOpen ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        {nav.map((item) => (
          <a
            key={item.href}
            href={`${base}${item.href}`}
            onClick={() => setMenuOpen(false)}
            className="font-display text-5xl text-cashmere"
            tabIndex={menuOpen ? 0 : -1}
          >
            {item.label}
          </a>
        ))}
      </div>
    </header>
  );
}
