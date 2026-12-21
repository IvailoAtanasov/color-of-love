"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { services } from "@/content/site";
import { trackBookingLead } from "@/lib/analytics";
import { SELECT_SERVICE_EVENT } from "./Services";
import { SELECT_SLOT_EVENT, type SelectSlotDetail } from "./Availability";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-2xl border border-espresso/25 bg-cashmere px-5 py-3.5 text-base text-espresso outline-none transition-colors focus:border-terra";

export function BookingForm() {
  const [status, setStatus] = useState<Status>("idle");
  const serviceRef = useRef<HTMLSelectElement>(null);
  const whenRef = useRef<HTMLInputElement>(null);

  // "Запази час" on a services card preselects that service.
  useEffect(() => {
    const onSelect = (e: Event) => {
      const title = (e as CustomEvent<string>).detail;
      if (serviceRef.current && services.some((s) => s.title === title)) serviceRef.current.value = title;
    };
    // A service page links here as /?usluga=<id>#contact.
    const fromPage = services.find((s) => s.id === new URLSearchParams(window.location.search).get("usluga"));
    if (fromPage && serviceRef.current) serviceRef.current.value = fromPage.title;
    // "Запази този час" in Свободни часове fills in the service and the chosen time.
    const onSlot = (e: Event) => {
      const { service, when } = (e as CustomEvent<SelectSlotDetail>).detail;
      if (serviceRef.current && services.some((s) => s.title === service)) serviceRef.current.value = service;
      if (whenRef.current) whenRef.current.value = when;
    };
    window.addEventListener(SELECT_SERVICE_EVENT, onSelect);
    window.addEventListener(SELECT_SLOT_EVENT, onSlot);
    return () => {
      window.removeEventListener(SELECT_SERVICE_EVENT, onSelect);
      window.removeEventListener(SELECT_SLOT_EVENT, onSlot);
    };
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      trackBookingLead(data.service ?? "");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-[32px] bg-espresso p-10 text-cashmere">
        <p className="font-display text-4xl italic">Благодарим!</p>
        <p className="mt-3 text-latte">Ще се свържем с вас до няколко часа, за да потвърдим часа.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 rounded-[32px] bg-cashmere/60 p-8 sm:p-10">
      <h3 className="mb-1 font-display text-4xl font-semibold">Запази час</h3>
      <label className="flex flex-col gap-2 text-sm font-medium">
        Име
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium">
        Телефон
        <input name="phone" type="tel" required autoComplete="tel" className={field} />
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium">
        Услуга
        <select ref={serviceRef} name="service" className={field} defaultValue={services[0].title}>
          {services.map((s) => (
            <option key={s.id}>{s.title}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium">
        Удобен ден и час (по желание)
        <input ref={whenRef} name="when" className={field} />
      </label>
      {/* Honeypot: real visitors never see or fill this. */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-2 rounded-full bg-espresso px-6 py-4 font-bold text-cashmere transition-transform hover:scale-[1.02] disabled:opacity-60"
      >
        {status === "sending" ? "Изпращане…" : "Изпрати заявка →"}
      </button>
      {status === "error" ? (
        <p role="alert" className="text-sm text-terra">
          Нещо се обърка. Моля, опитайте отново или ни се обадете.
        </p>
      ) : null}
    </form>
  );
}
