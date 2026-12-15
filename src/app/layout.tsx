import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import Script from "next/script";
import { AnalyticsScripts, consentDefaults } from "@/components/analytics/AnalyticsScripts";
import { site } from "@/content/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${site.name} ${site.owner} – салон за красота`,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "bg_BG",
    siteName: site.name,
    title: `${site.name} ${site.owner}`,
    description: site.description,
    images: [{ url: "/images/hero.jpg", width: 2184, height: 1284, alt: `Интериорът на ${site.name}` }],
  },
  icons: { icon: "/brand/logo-color.png" },
};

export const viewport: Viewport = {
  themeColor: "#3b2a21",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bg" className={`${cormorant.variable} ${manrope.variable} antialiased`}>
      <body className="font-sans">
        {/* Google Consent Mode defaults must run before any Google tag loads. */}
        <Script id="consent-defaults" strategy="beforeInteractive">
          {consentDefaults}
        </Script>
        {children}
        <AnalyticsScripts />
      </body>
    </html>
  );
}
