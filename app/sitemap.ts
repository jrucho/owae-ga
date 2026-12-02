import type { MetadataRoute } from "next";
import { languageAlternates, languagePath, siteLanguages, siteUrl } from "@/lib/site-language";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...siteLanguages.map(({code}) => ({
      url: `${siteUrl}${languagePath(code)}`,
      alternates: { languages: Object.fromEntries(Object.entries(languageAlternates).map(([locale, path]) => [locale, `${siteUrl}${path}`])) },
      changeFrequency: "weekly" as const,
      priority: 1,
    })),
    {
      url: "https://owae.ga/Beatmaker_Cues.html",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://owae.ga/Swiss-VJ.html",
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];
}
