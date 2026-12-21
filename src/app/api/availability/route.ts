import { NextResponse } from "next/server";
import { services, team } from "@/content/site";
import { addDays, todayInSalon, DAYS_AHEAD, type WeekAvailability } from "@/lib/availability";
import { mockAvailableHours } from "@/lib/availability-mock";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * GET /api/availability?service=<service id>&start=YYYY-MM-DD
 * Free slots for every specialist for the 7 days from `start`, as { [teamId]: { [date]: Slot[] } }.
 *
 * Today the data is MOCKED (src/lib/availability-mock.ts). With FitSys this becomes one
 * `GET /reservation/get-available-hours?site_id&services&instructor_id&start&end` call per
 * specialist, made in parallel from here with server-only credentials, and never cached.
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const service = params.get("service") ?? "";
  const today = todayInSalon();
  const start = params.get("start") ?? today;

  if (!services.some((s) => s.id === service) || !DATE.test(start)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if (start < today || start > addDays(today, DAYS_AHEAD)) {
    return NextResponse.json({ error: "out_of_range" }, { status: 400 });
  }

  const end = addDays(start, 6);
  const week: WeekAvailability = Object.fromEntries(
    team.map((m) => [m.id, mockAvailableHours(m.id, service, start, end)]),
  );
  return NextResponse.json(week, { headers: { "Cache-Control": "no-store" } });
}
