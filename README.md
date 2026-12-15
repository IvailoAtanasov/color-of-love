# Color of Love by Poli — website

One-page site for the Color of Love salon. Next.js 16 (App Router), Tailwind CSS 4, GSAP + ScrollTrigger, Lenis smooth scroll. Deployed on Vercel.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the IDs you have
npm run dev                  # http://localhost:3000
```

## Where things live

| What | File |
| --- | --- |
| Texts, prices, team, contacts | `src/content/site.ts` |
| Colours and fonts | `src/app/globals.css` (`@theme`), `src/app/layout.tsx` |
| Sections | `src/components/sections/*` |
| Hero photo, logos | `public/images/hero.jpg`, `public/brand/*` |
| Analytics, cookie banner | `src/components/analytics/*`, `src/lib/analytics.ts` |
| Booking form endpoint | `src/app/api/booking/route.ts` |

Replace every `[ПЛЕЙСХОЛДЪР]` in `src/content/site.ts` before launch. Team portraits and gallery photos: add the
files under `public/images/` and set `photo` / `src` in the same file.

## Tracking

All tags are optional and switched on by environment variables (see `.env.example`):

- **Google Tag Manager** – `NEXT_PUBLIC_GTM_ID`
- **Google Analytics 4** – `NEXT_PUBLIC_GA_ID` (leave empty if GA4 is configured inside GTM)
- **Google Ads** – `NEXT_PUBLIC_GOOGLE_ADS_ID` + `NEXT_PUBLIC_GOOGLE_ADS_BOOKING_LABEL` for the booking conversion
- **Meta Pixel** – `NEXT_PUBLIC_META_PIXEL_ID`

Consent: Google Consent Mode v2 starts as *denied*; the Meta Pixel starts with consent *revoked*. The cookie banner
grants both when the visitor accepts. "Настройки на бисквитките" in the footer reopens it.

Events sent: `booking_cta_click` (floating button), `generate_lead` (form sent) + Google Ads conversion + Meta `Lead`.
All events are also pushed to `dataLayer`, so they can be used as GTM triggers.

## Booking emails

Set `RESEND_API_KEY`, `BOOKING_EMAIL_TO` (and optionally `BOOKING_EMAIL_FROM` on a verified domain) to have each
request emailed to the salon. Without them requests are only written to the server log.

## Deploy

Import the repository in Vercel, add the environment variables, deploy. No extra configuration needed.
