// Shared by the availability API route and the "Свободни часове" section.
// Shapes follow FitSys `GET /reservation/get-available-hours` (see docs/fitsys-integration.md).

/** One FitSys slot: 15 minutes long. */
export type Slot = { time: string; is_reserved: boolean };
/** FitSys response: slots keyed by date (YYYY-MM-DD). */
export type AvailableHours = Record<string, Slot[]>;
/** Our API response: one FitSys response per specialist, keyed by team id. */
export type WeekAvailability = Record<string, AvailableHours>;

export const SALON_TZ = "Europe/Sofia";
export const SLOT_MINUTES = 15;
/** Start times offered to visitors are on this grid, even though FitSys slots are 15 minutes. */
export const START_EVERY = 30;
/** Visitors can look at most this many days ahead (FitSys `days_ahead` defaults to 60). */
export const DAYS_AHEAD = 60;

export const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
export const fromMinutes = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Today's date at the salon, YYYY-MM-DD. */
export function todayInSalon(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: SALON_TZ }).format(now);
}

/** Minutes since midnight at the salon. */
export function minutesNowInSalon(now = new Date()) {
  const t = new Intl.DateTimeFormat("en-GB", {
    timeZone: SALON_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return toMinutes(t);
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Start times where the whole service fits: every 15-minute slot from the start until
 * `duration` minutes later must be free, and the service must end by closing time.
 */
export function startTimes(slots: Slot[] | undefined, duration: number): string[] {
  if (!slots?.length) return [];
  const all = slots.map((s) => toMinutes(s.time));
  const free = new Set(slots.filter((s) => !s.is_reserved).map((s) => toMinutes(s.time)));
  const closing = Math.max(...all) + SLOT_MINUTES;
  return all
    .filter((m) => m % START_EVERY === 0 && m + duration <= closing)
    .filter((m) => {
      for (let t = m; t < m + duration; t += SLOT_MINUTES) if (!free.has(t)) return false;
      return true;
    })
    .map(fromMinutes);
}
