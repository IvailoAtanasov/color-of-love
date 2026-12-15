"use client";

// IDs come from environment variables (see .env.example). Any of them may be empty.
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "";
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
export const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "";
export const ADS_BOOKING_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_BOOKING_LABEL ?? "";
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";

export const CONSENT_KEY = "col-consent";
export const CONSENT_EVENT = "col:consent";
export const OPEN_CONSENT_EVENT = "col:open-consent";

export type Consent = "granted" | "denied";

type Gtag = (...args: unknown[]) => void;
type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    fbq?: Fbq;
  }
}

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Consent) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {}
  window.gtag?.("consent", "update", {
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
    analytics_storage: value,
  });
  window.fbq?.("consent", value === "granted" ? "grant" : "revoke");
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

/** Sends one event to GTM (dataLayer), GA4/Ads (gtag) and Meta Pixel (fbq). */
export function track(event: string, params: Record<string, unknown> = {}) {
  window.dataLayer?.push({ event, ...params });
  if (GA_ID || ADS_ID) window.gtag?.("event", event, params);
}

export function trackBookingClick(location: string) {
  track("booking_cta_click", { location });
  window.fbq?.("trackCustom", "BookingClick", { location });
}

export function trackBookingLead(service: string) {
  track("generate_lead", { service });
  if (ADS_ID && ADS_BOOKING_LABEL) {
    window.gtag?.("event", "conversion", { send_to: `${ADS_ID}/${ADS_BOOKING_LABEL}` });
  }
  window.fbq?.("track", "Lead", { content_name: service });
}
