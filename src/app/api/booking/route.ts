import { NextResponse } from "next/server";

type Booking = { name?: string; phone?: string; service?: string; when?: string; company?: string };

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * Receives booking requests. If RESEND_API_KEY and BOOKING_EMAIL_TO are set, the request is
 * emailed to the salon via Resend (https://resend.com); otherwise it is only logged.
 */
export async function POST(req: Request) {
  let body: Booking;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Honeypot filled → silently accept and drop (bots).
  if (clean(body.company)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 100);
  const phone = clean(body.phone, 40);
  const service = clean(body.service, 60);
  const when = clean(body.when, 120);
  if (!name || !/^[+\d\s()-]{6,}$/.test(phone)) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.BOOKING_EMAIL_TO;
  const from = process.env.BOOKING_EMAIL_FROM ?? "Color of Love <onboarding@resend.dev>";

  if (apiKey && to) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        subject: `Нова заявка за час: ${service} – ${name}`,
        text: `Име: ${name}\nТелефон: ${phone}\nУслуга: ${service}\nУдобно време: ${when || "—"}`,
      }),
    });
    if (!res.ok) return NextResponse.json({ ok: false }, { status: 502 });
  } else {
    console.info("[booking]", { name, phone, service, when });
  }

  return NextResponse.json({ ok: true });
}
