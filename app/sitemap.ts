import type { MetadataRoute } from "next";
import { nafilaData } from "@/data/ramadan";

export const dynamic = "force-static";

const SITE_URL = "https://www.nafila-ramadan.com";
const LAST_MODIFIED = new Date("2026-12-12");

export default function sitemap(): MetadataRoute.Sitemap {
  const nights = nafilaData.map((night) => ({
    url: `${SITE_URL}/nuit/${night.night}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "yearly" as const,
    priority: 0.8,
  }));

  const suras = Array.from({ length: 114 }, (_, i) => ({
    url: `${SITE_URL}/coran/${i + 1}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "yearly" as const,
    priority: 0.5,
  }));

  const juz = Array.from({ length: 30 }, (_, i) => ({
    url: `${SITE_URL}/coran/juz/${i + 1}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "yearly" as const,
    priority: 0.5,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly" as const,
      priority: 1,
    },
    ...nights,
    {
      url: `${SITE_URL}/coran`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/coran/juz`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    },
    ...suras,
    ...juz,
  ];
}
