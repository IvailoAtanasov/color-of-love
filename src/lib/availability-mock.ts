// MOCK: stands in for FitSys until the credentials arrive. Delete this file once
// /api/availability calls FitSys `reservation/get-available-hours` instead.

import { addDays, fromMinutes, minutesNowInSalon, todayInSalon, SLOT_MINUTES, type AvailableHours } from "./availability";

const OPEN = 8 * 60; // Понеделник–Неделя 08:00–20:00
const CLOSE = 20 * 60;

/** Small stable hash, so the same specialist and day always show the same mock bookings. */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Same shape as FitSys get-available-hours: 15-minute slots from opening to closing. */
export function mockAvailableHours(specialistId: string, serviceId: string, start: string, end: string): AvailableHours {
  const today = todayInSalon();
  const nowMinutes = minutesNowInSalon();
  const result: AvailableHours = {};

  for (let date = start; date <= end; date = addDays(date, 1)) {
    // Roughly one day in six is almost fully booked.
    const busyDay = hash(`${specialistId}|${date}`) % 6 === 0;
    const slots = [];
    for (let m = OPEN; m < CLOSE; m += SLOT_MINUTES) {
      // Bookings come in one-hour blocks, like real appointments.
      const block = hash(`${specialistId}|${serviceId}|${date}|${Math.floor(m / 60)}`);
      const booked = busyDay ? block % 5 !== 0 : block % 3 === 0;
      const past = date < today || (date === today && m <= nowMinutes);
      slots.push({ time: fromMinutes(m), is_reserved: booked || past });
    }
    result[date] = slots;
  }
  return result;
}
