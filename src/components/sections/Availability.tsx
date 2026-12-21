"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { bookingPolicy, services, site, team } from "@/content/site";
import { trackBookingLead } from "@/lib/analytics";
import { SELECT_SERVICE_EVENT } from "./Services";
import { addDays, startTimes, todayInSalon, toMinutes, DAYS_AHEAD, type WeekAvailability } from "@/lib/availability";

/** "Запиши" on a team member preselects that specialist here (detail: team id). */
export const SELECT_SPECIALIST_EVENT = "col:select-specialist";

const placeholderTones = ["#c98b6e", "#cdb49b", "#d9a98f", "#b89a80"];
const LAST_WEEK = Math.floor(DAYS_AHEAD / 7);
/** These services are confirmed only after a consultation and a deposit (see bookingPolicy). */
const DEPOSIT_SERVICES = new Set(["lightening", "color-correction", "bleaching"]);

/** Shortest listed time for a service, e.g. "45 мин." → 45; 60 when nothing is listed. */
function durationOf(serviceId: string) {
  const s = services.find((x) => x.id === serviceId);
  const mins = (s?.items ?? []).map((i) => Number(/(\d+)\s*мин/.exec(i.time ?? "")?.[1])).filter((n) => n > 0);
  return mins.length ? Math.min(...mins) : 60;
}

const dayDate = (date: string) => new Date(`${date}T12:00:00Z`);
const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("bg-BG", { ...opts, timeZone: "UTC" });
const weekdayShort = fmt({ weekday: "short" });
const dayLong = fmt({ weekday: "long", day: "numeric", month: "long" });

const groupsOf = (times: string[]) =>
  [
    { label: "Сутрин", from: 0, to: 12 * 60 },
    { label: "Следобед", from: 12 * 60, to: 17 * 60 },
    { label: "Вечер", from: 17 * 60, to: 24 * 60 },
  ]
    .map((g) => ({ ...g, times: times.filter((t) => toMinutes(t) >= g.from && toMinutes(t) < g.to) }))
    .filter((g) => g.times.length);

const noSubscribe = () => () => {};
/** A service page links here as /?usluga=<service id>#chasove. */
const serviceFromUrl = () => {
  const id = new URLSearchParams(window.location.search).get("usluga");
  return services.some((s) => s.id === id) ? id : null;
};

type Status = "idle" | "sending" | "sent" | "error";
const field =
  "w-full rounded-2xl border border-cashmere/25 bg-cashmere/8 px-4 py-3 text-base text-cashmere outline-none transition-colors placeholder:text-sand/70 focus:border-terra-light";

type Pick = { specialist: string; date: string; time: string };

export function Availability() {
  const [view, setView] = useState<"specialist" | "day">("specialist");
  const urlService = useSyncExternalStore(noSubscribe, serviceFromUrl, () => null);
  const [chosenService, setServiceId] = useState<string | null>(null);
  const serviceId = chosenService ?? urlService ?? services[0].id;
  const [specialist, setSpecialist] = useState(team[0].id);
  // "Today" is read in the browser (null while prerendering) so the page never carries a stale date.
  const today = useSyncExternalStore(noSubscribe, todayInSalon, () => null);
  const [week, setWeek] = useState(0);
  const [dayIndex, setDayIndex] = useState(0);
  const [pick, setPick] = useState<Pick | null>(null);
  const [data, setData] = useState<{ key: string; slots: WeekAvailability } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  const start = today ? addDays(today, week * 7) : null;
  const key = start ? `${serviceId}|${start}` : null;

  useEffect(() => {
    if (!start || !key) return;
    const ctrl = new AbortController();
    fetch(`/api/availability?service=${encodeURIComponent(serviceId)}&start=${start}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((slots: WeekAvailability) => setData({ key, slots }))
      .catch((e: Error) => {
        if (e.name !== "AbortError") setFailed(key);
      });
    return () => ctrl.abort();
  }, [key, serviceId, start]);

  const loading = !data || data.key !== key;
  const error = failed === key;
  const duration = durationOf(serviceId);
  const service = services.find((s) => s.id === serviceId)!;
  const dates = useMemo(() => (start ? Array.from({ length: 7 }, (_, i) => addDays(start, i)) : []), [start]);
  const date = dates[dayIndex];

  const timesFor = (who: string, d: string | undefined) =>
    loading || !data || !d ? [] : startTimes(data.slots[who]?.[d], duration);

  const resetPick = () => {
    setPick(null);
    setStatus("idle");
  };
  const choose = (p: Pick) => {
    setPick(p);
    setStatus("idle");
  };
  const chooseService = (id: string) => {
    setServiceId(id);
    setFailed(null);
    resetPick();
  };
  const chooseWeek = (w: number) => {
    setWeek(w);
    setDayIndex(0);
    setFailed(null);
    resetPick();
  };

  // "Запази час" on a services card or "Запиши" on a team member preselects them here.
  useEffect(() => {
    const onService = (e: Event) => {
      const found = services.find((s) => s.title === (e as CustomEvent<string>).detail);
      if (found) {
        setServiceId(found.id);
        setFailed(null);
        setPick(null);
        setStatus("idle");
      }
    };
    const onSpecialist = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (team.some((m) => m.id === id)) {
        setView("specialist");
        setSpecialist(id);
        setPick(null);
        setStatus("idle");
      }
    };
    window.addEventListener(SELECT_SERVICE_EVENT, onService);
    window.addEventListener(SELECT_SPECIALIST_EVENT, onSpecialist);
    return () => {
      window.removeEventListener(SELECT_SERVICE_EVENT, onService);
      window.removeEventListener(SELECT_SPECIALIST_EVENT, onSpecialist);
    };
  }, []);

  const picked = pick && pick.date === date ? pick : null;
  const pickedName = team.find((m) => m.id === (picked?.specialist ?? specialist))!.name;

  // Sends the request by email via /api/booking, as the old contact form did.
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!picked) return;
    const form = e.currentTarget;
    const data = {
      ...(Object.fromEntries(new FormData(form)) as Record<string, string>),
      service: service.title,
      when: `${dayLong.format(dayDate(picked.date))}, ${picked.time} · ${pickedName}`,
    };
    setStatus("sending");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      trackBookingLead(service.title);
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  const label = "eyebrow mb-4 text-[11px] font-bold text-cocoa";
  const pill = (on: boolean) =>
    `min-h-11 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors duration-300 ${
      on ? "border-espresso bg-espresso text-cashmere" : "border-espresso/30 hover:border-espresso"
    }`;
  const tab = (on: boolean) =>
    `min-h-11 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-300 ${on ? "bg-espresso text-cashmere" : "hover:text-mocha"}`;
  const slotBtn = (on: boolean, small = false) =>
    `${small ? "min-w-16 rounded-xl px-2.5 text-sm" : "min-w-21 rounded-2xl px-4 text-[15px]"} min-h-11 border py-2 font-semibold tabular-nums transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 ${
      on ? "border-terra bg-terra text-cashmere" : "border-espresso/20 bg-white/30 hover:border-terra"
    }`;

  const avatar = (i: number, size: string) => {
    const m = team[i];
    return (
      <span
        className={`relative grid shrink-0 place-items-center overflow-hidden rounded-t-full rounded-b-[10px] ${size}`}
        style={{ background: placeholderTones[i % placeholderTones.length] }}
      >
        {m.photo ? (
          <Image src={m.photo} alt="" fill sizes="56px" className="object-cover" />
        ) : (
          <span aria-hidden="true" className="font-display text-2xl italic text-espresso/55">
            {m.name.charAt(0)}
          </span>
        )}
      </span>
    );
  };

  const slotPlaceholders = (n: number, small = false) =>
    Array.from({ length: n }, (_, i) => (
      <span key={i} className={`${small ? "w-16" : "w-21"} h-11 animate-pulse rounded-2xl bg-espresso/8`} />
    ));

  const loadError = error ? (
    <p role="alert" className="rounded-[20px] border border-dashed border-espresso/35 p-7 text-[15px] text-cocoa">
      Не успяхме да заредим свободните часове. Опитайте отново или се обадете на{" "}
      <a href={site.phoneHref} className="link-underline font-semibold text-espresso">
        {site.phone}
      </a>
      .
    </p>
  ) : null;

  return (
    <section id="chasove" data-nav-theme="light" className="px-6 pb-36 pt-28 sm:px-8">
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-8">
          <div>
            <p className="eyebrow mb-7 text-cocoa">(05) Свободни часове</p>
            <h2 className="font-display text-[clamp(52px,8vw,124px)] font-medium leading-[0.88] tracking-[-0.03em]">
              Избери
              <br />
              <em className="text-mocha">своя час.</em>
            </h2>
          </div>
          {/* The floating "Резервирай час" button parks here. */}
          <div id="booking-slot" aria-hidden="true" className="hidden size-[220px] shrink-0 md:block" />
        </div>
        <div className="mb-12 flex">
          <div role="group" aria-label="Изглед" className="flex gap-1.5 rounded-full border border-espresso/25 p-1.5">
            <button type="button" aria-pressed={view === "specialist"} onClick={() => setView("specialist")} className={tab(view === "specialist")}>
              По специалист
            </button>
            <button type="button" aria-pressed={view === "day"} onClick={() => setView("day")} className={tab(view === "day")}>
              Всички за деня
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-10">
          <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-10">
            <div>
              <p className={label}>1 · Услуга</p>
              <div className="flex flex-wrap gap-2.5">
                {services.map((s) => (
                  <button key={s.id} type="button" aria-pressed={serviceId === s.id} onClick={() => chooseService(s.id)} className={pill(serviceId === s.id)}>
                    {s.title}
                  </button>
                ))}
              </div>
            </div>

            {view === "specialist" ? (
              <div>
                <p className={label}>2 · Специалист</p>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3">
                  {team.map((m, i) => {
                    const on = specialist === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          setSpecialist(m.id);
                          resetPick();
                        }}
                        className={`flex items-center gap-3.5 rounded-[22px] border p-3 pr-4 text-left transition-colors duration-300 ${
                          on ? "border-espresso bg-espresso text-cashmere" : "border-espresso/20 hover:border-espresso"
                        }`}
                      >
                        {avatar(i, "size-13")}
                        <span className="flex min-w-0 flex-col gap-1">
                          <span className="font-display text-2xl leading-none">{m.name}</span>
                          <span className="text-xs opacity-75">{m.role}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className={`${label} mb-0`}>{view === "specialist" ? "3 · Ден" : "2 · Ден"}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label="Предишна седмица"
                    disabled={week === 0}
                    onClick={() => chooseWeek(week - 1)}
                    className="grid size-11 place-items-center rounded-full border border-espresso/30 transition-colors hover:border-espresso disabled:opacity-35"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Следваща седмица"
                    disabled={week >= LAST_WEEK}
                    onClick={() => chooseWeek(week + 1)}
                    className="grid size-11 place-items-center rounded-full border border-espresso/30 transition-colors hover:border-espresso disabled:opacity-35"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {(dates.length ? dates : Array.from({ length: 7 }, () => "")).map((d, i) => {
                  const on = dayIndex === i;
                  const count = view === "specialist" ? timesFor(specialist, d).length : team.reduce((n, m) => n + timesFor(m.id, d).length, 0);
                  const full = !loading && !error && count === 0;
                  return (
                    <button
                      key={d || i}
                      type="button"
                      aria-pressed={on}
                      disabled={!d}
                      onClick={() => {
                        setDayIndex(i);
                        resetPick();
                      }}
                      className={`flex flex-col items-center gap-1.5 rounded-[18px] border px-0.5 py-3.5 transition-colors duration-300 ${
                        on ? "border-espresso bg-espresso text-cashmere" : "border-espresso/20 hover:border-espresso"
                      } ${full && !on ? "opacity-45" : ""}`}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-[0.15em] opacity-75">{d ? weekdayShort.format(dayDate(d)).replace(".", "") : "\u00a0"}</span>
                      <span className="font-display text-[34px] leading-none">{d ? dayDate(d).getUTCDate() : "\u00a0"}</span>
                      <span className="text-[11px] opacity-80">
                        {loading || error ? "\u00a0" : full ? "заето" : <>{count}<span className="max-sm:hidden"> свободни</span></>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div aria-live="polite">
              <p className={label}>
                {view === "specialist" ? "4 · Свободен час" : "3 · Специалист и час"}
                {date ? ` · ${dayLong.format(dayDate(date))}` : ""}
              </p>
              {loadError}
              {!error && view === "specialist" ? (
                loading ? (
                  <div className="flex flex-wrap gap-2">{slotPlaceholders(10)}</div>
                ) : timesFor(specialist, date).length === 0 ? (
                  <p className="rounded-[20px] border border-dashed border-espresso/35 p-7 text-[15px] text-cocoa">
                    Няма свободни часове за този ден. Изберете друг ден или друг специалист.
                  </p>
                ) : (
                  <div className="flex flex-col gap-5">
                    {groupsOf(timesFor(specialist, date)).map((g) => (
                      <div key={g.label} className="flex flex-wrap items-start gap-x-5 gap-y-2">
                        <span className="w-23 pt-3 text-[13px] font-semibold text-cocoa">{g.label}</span>
                        <div className="flex flex-[1_1_300px] flex-wrap gap-2">
                          {g.times.map((t) => {
                            const on = picked?.specialist === specialist && picked.time === t;
                            return (
                              <button key={t} type="button" aria-pressed={on} onClick={() => choose({ specialist, date, time: t })} className={slotBtn(on)}>
                                {t}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : null}
              {!error && view === "day" ? (
                <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5">
                  {team.map((m, i) => {
                    const times = timesFor(m.id, date);
                    return (
                      <div key={m.id} className="flex flex-col gap-3.5 rounded-3xl border border-espresso/20 bg-white/25 p-5">
                        <div className="flex items-center gap-3">
                          {avatar(i, "size-11")}
                          <span className="flex min-w-0 flex-col gap-1">
                            <span className="font-display text-[22px] leading-none">{m.name}</span>
                            <span className="text-xs text-cocoa">
                              {loading ? "\u00a0" : times.length ? `${times.length} свободни часа` : "Няма свободни часове"}
                            </span>
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {loading
                            ? slotPlaceholders(4, true)
                            : times.map((t) => {
                                const on = picked?.specialist === m.id && picked.time === t;
                                return (
                                  <button
                                    key={t}
                                    type="button"
                                    aria-pressed={on}
                                    aria-label={`${t} при ${m.name}`}
                                    onClick={() => choose({ specialist: m.id, date, time: t })}
                                    className={slotBtn(on, true)}
                                  >
                                    {t}
                                  </button>
                                );
                              })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>

          <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-5 rounded-t-[200px] rounded-b-[28px] bg-espresso px-8 pb-8 pt-24 text-cashmere lg:sticky lg:top-28">
            <p className="eyebrow text-center text-[11px] font-bold text-terra-light">Твоят час</p>
            <p className="text-center font-display text-[64px] italic leading-none tabular-nums">{picked ? picked.time : "— : —"}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 border-t border-cashmere/20 pt-5 text-sm">
              <dt className="text-sand">Услуга</dt>
              <dd className="text-right">{service.title}</dd>
              <dt className="text-sand">Специалист</dt>
              <dd className="text-right">{picked || view === "specialist" ? pickedName : "—"}</dd>
              <dt className="text-sand">Ден</dt>
              <dd className="text-right">{date ? dayLong.format(dayDate(date)) : "—"}</dd>
            </dl>
            {DEPOSIT_SERVICES.has(serviceId) ? (
              <p className="rounded-2xl border border-terra-light/50 p-3.5 text-[13px] leading-normal text-cashmere-deep">
                {bookingPolicy.title} Тази услуга се потвърждава след консултация и депозит.
              </p>
            ) : null}
            {picked && status === "sent" ? (
              <div role="status" className="rounded-3xl bg-cashmere/10 p-6 text-center">
                <p className="font-display text-4xl italic">Благодарим!</p>
                <p className="mt-2 text-sm text-latte">Ще се свържем с вас до няколко часа, за да потвърдим часа.</p>
              </div>
            ) : picked ? (
              <form onSubmit={submit} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1.5 text-sm font-medium text-latte">
                  Име
                  <input name="name" required autoComplete="name" className={field} />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-medium text-latte">
                  Телефон
                  <input name="phone" type="tel" required autoComplete="tel" className={field} />
                </label>
                {/* Honeypot: real visitors never see or fill this. */}
                <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="mt-1 rounded-full bg-terra px-6 py-4.5 text-[15px] font-bold text-cashmere transition-transform duration-300 hover:scale-[1.02] disabled:opacity-60"
                >
                  {status === "sending" ? "Изпращане…" : "Запази този час →"}
                </button>
                {status === "error" ? (
                  <p role="alert" className="text-center text-sm text-terra-light">
                    Нещо се обърка. Опитайте отново или се обадете на {site.phone}.
                  </p>
                ) : null}
              </form>
            ) : (
              <>
                <p className="rounded-full bg-cashmere/10 px-6 py-4.5 text-center text-[15px] font-bold text-sand">Изберете свободен час</p>
                <p className="text-center text-xs text-sand">
                  Не намирате удобен час? Обадете се на{" "}
                  <a href={site.phoneHref} className="link-underline text-cashmere">
                    {site.phone}
                  </a>
                </p>
              </>
            )}
            {/* MOCK: say "на живо от FitSys" once /api/availability calls FitSys. */}
            <p className="text-center text-xs text-sand">Примерни часове · скоро на живо от FitSys</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
