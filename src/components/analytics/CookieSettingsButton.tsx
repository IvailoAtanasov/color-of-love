"use client";

import { OPEN_CONSENT_EVENT } from "@/lib/analytics";

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className="link-underline py-3 text-espresso"
    >
      Настройки на бисквитките
    </button>
  );
}
