import { services, site, type MenuSection } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

/** Schema.org JSON-LD for search engines, built from src/content/site.ts. */

export const salonId = `${siteUrl}/#salon`;

export const servicePath = (s: MenuSection) => (s.details ? `/uslugi/${s.details.slug}` : null);

/** "30 €" → "30"; prices like "След консултация" have no number and get no price. */
const priceValue = (price: string) => price.match(/\d+(?:[.,]\d+)?/)?.[0]?.replace(",", ".");

/** "45 мин." → "PT45M" (ISO 8601 duration). */
const duration = (time?: string) => {
  const min = time?.match(/\d+/)?.[0];
  return min ? `PT${min}M` : undefined;
};

const offer = (s: MenuSection, item: MenuSection["items"][number]) => {
  const price = priceValue(item.price);
  const path = servicePath(s);
  return {
    "@type": "Offer",
    ...(price ? { price, priceCurrency: "EUR" } : {}),
    itemOffered: {
      "@type": "Service",
      name: item.name,
      category: s.title,
      ...(duration(item.time) ? { timeRequired: duration(item.time) } : {}),
      ...(path ? { url: `${siteUrl}${path}` } : {}),
    },
  };
};

const catalog = (s: MenuSection) => ({
  "@type": "OfferCatalog",
  name: s.title,
  itemListElement: s.items.map((item) => offer(s, item)),
});

/** The salon itself, with the whole price list. Used on the home page. */
export function salonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    "@id": salonId,
    name: `${site.name} ${site.owner}`,
    description: site.description,
    url: siteUrl,
    image: `${siteUrl}/images/hero.jpg`,
    logo: `${siteUrl}/brand/logo-color.png`,
    telephone: "+359893043837",
    address: {
      "@type": "PostalAddress",
      streetAddress: "ул. Константин Коцев, кв. Кръстова вада",
      addressLocality: site.city,
      addressCountry: "BG",
    },
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "08:00",
      closes: "20:00",
    },
    priceRange: "€€",
    sameAs: [site.instagram, site.facebook],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Услуги",
      itemListElement: services.map(catalog),
    },
  };
}

/** One service page: the service, its questions and its place in the site. */
export function serviceJsonLd(s: MenuSection) {
  const d = s.details!;
  const url = `${siteUrl}/uslugi/${d.slug}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: d.heading,
      serviceType: s.title,
      description: d.seoDescription,
      url,
      provider: { "@id": salonId },
      areaServed: { "@type": "City", name: site.city },
      hasOfferCatalog: catalog(s),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: d.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Начало", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Услуги", item: `${siteUrl}/#services` },
        { "@type": "ListItem", position: 3, name: d.heading, item: url },
      ],
    },
  ];
}

/** Safe to put inside <script type="application/ld+json">. */
export const jsonLdHtml = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
