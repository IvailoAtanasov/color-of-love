"use client";

import { useEffect, useState } from "react";
import { getConsent, setConsent, OPEN_CONSENT_EVENT } from "@/lib/analytics";

export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (getConsent() === null) {
      const t = setTimeout(() => setOpen(true), 2500);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, show);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, show);
  }, []);

  if (!open) return null;

  const choose = (v: "granted" | "denied") => {
    setConsent(v);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Бисквитки"
      className="fixed inset-x-4 bottom-4 z-[80] mx-auto max-w-xl rounded-3xl bg-espresso p-6 text-cashmere shadow-2xl sm:left-6 sm:right-auto sm:mx-0"
    >
      <p className="font-display text-2xl italic">Бисквитки ✦</p>
      <p className="mt-2 text-sm leading-relaxed text-latte">
        Използваме бисквитки за анализ на посещенията и за по-подходяща реклама (Google и Meta).
        Можете да ги приемете или да оставите само необходимите.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="rounded-full bg-terra px-6 py-3 text-sm font-bold text-cashmere transition-transform hover:scale-[1.03]"
        >
          Приемам
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="rounded-full border border-latte/50 px-6 py-3 text-sm font-bold text-cashmere transition-colors hover:bg-cashmere/10"
        >
          Само необходимите
        </button>
      </div>
    </div>
  );
}
