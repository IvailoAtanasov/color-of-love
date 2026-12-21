import type { MetadataRoute } from "next";
import { services } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = siteUrl;
  return [
    { url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...services
      .filter((s) => s.details)
      .map((s) => ({
        url: `${url}/uslugi/${s.details!.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
  ];
}
