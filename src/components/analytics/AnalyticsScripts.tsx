import Script from "next/script";
import { GoogleTagManager } from "@next/third-parties/google";
import { MetaPixel } from "./MetaPixel";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

/**
 * Google Consent Mode v2: everything starts "denied" (EU/GDPR) unless the visitor
 * already accepted. The cookie banner updates consent; tags respect it.
 */
export const consentDefaults = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
var c = null; try { c = localStorage.getItem('col-consent'); } catch (e) {}
var s = c === 'granted' ? 'granted' : 'denied';
gtag('consent', 'default', {
  ad_storage: s, ad_user_data: s, ad_personalization: s, analytics_storage: s,
  functionality_storage: 'granted', security_storage: 'granted', wait_for_update: 500
});
gtag('set', 'ads_data_redaction', true);
gtag('js', new Date());
`;

export function AnalyticsScripts() {
  const gtagId = GA_ID || ADS_ID;
  return (
    <>
      {GTM_ID ? <GoogleTagManager gtmId={GTM_ID} /> : null}

      {gtagId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`}
            strategy="afterInteractive"
          />
          <Script id="gtag-config" strategy="afterInteractive">
            {[
              GA_ID ? `gtag('config', '${GA_ID}');` : "",
              ADS_ID ? `gtag('config', '${ADS_ID}');` : "",
            ].join("\n")}
          </Script>
        </>
      ) : null}

      {PIXEL_ID ? <MetaPixel pixelId={PIXEL_ID} /> : null}
    </>
  );
}
