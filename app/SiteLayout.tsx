import type { Metadata } from "next";
import { salthick } from "@/lib/salthick";
import { translator } from "@/lib/site-copy";
import { languageAlternates, languagePath, siteUrl, type SiteLocale } from "@/lib/site-language";
import "./globals.css";

const siteDescription =
  "Electronic records, live visuals, books and browser instruments by Carlos Abeijón Martínez, based in Lausanne with roots in Galicia.";
const openGraphLocales = { en: "en_US", fr: "fr_FR", gl: "gl_ES", es: "es_ES" } as const;

export function siteMetadata(locale: SiteLocale): Metadata {
  const t = translator(locale);
  const title = t("owae.ga — Music, Visuals & Creative Tools");
  const description = t(siteDescription);
  const canonical = languagePath(locale);
  return {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical, languages: languageAlternates },
  authors: [{ name: "Carlos Abeijón Martínez", url: siteUrl }],
  creator: "Carlos Abeijón Martínez",
  openGraph: {
    type: "website",
    locale: openGraphLocales[locale],
    alternateLocale: Object.values(openGraphLocales).filter((value) => value !== openGraphLocales[locale]),
    url: canonical,
    siteName: "owae.ga",
    title,
    description,
    images: [{
      url: "/owae-ga-social.jpg",
      width: 1200,
      height: 630,
      alt: title,
    }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/owae-ga-social.jpg"],
  },
  icons: {
    icon: [{ url: "/favicon.svg?v=2026", type: "image/svg+xml" }],
    shortcut: "/favicon.svg?v=2026",
    apple: "/apple-touch-icon.png",
  },
  };
}

function siteStructuredData(locale: SiteLocale) {
  const t = translator(locale);
  return {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "owae.ga",
      description: t(siteDescription),
      inLanguage: locale,
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#carlos-abeijon-martinez`,
      name: "Carlos Abeijón Martínez",
      url: siteUrl,
      sameAs: [
        "https://owaega.bandcamp.com/",
        "https://open.spotify.com/artist/3CHA9jnHDxkhqaOvWoRWoJ",
        "https://www.instagram.com/owae.ga",
      ],
    },
    {
      "@type": "MusicAlbum",
      "@id": `${siteUrl}/#salthick`,
      name: salthick.title,
      description: t(salthick.description),
      url: `${siteUrl}/#salthick`,
      sameAs: [salthick.spotify, salthick.bandcamp],
      albumReleaseType: "https://schema.org/SingleRelease",
      datePublished: salthick.releaseDate,
      image: `${siteUrl}${salthick.cover}`,
      numTracks: 1,
      byArtist: { "@id": `${siteUrl}/#carlos-abeijon-martinez` },
      subjectOf: { "@id": `${siteUrl}/#salthick-film` },
    },
    {
      "@type": "VideoObject",
      "@id": `${siteUrl}/#salthick-film`,
      name: salthick.film.title,
      description: t("The official film for {title} by owae.ga, directed by {director}.", { title: salthick.title, director: salthick.film.director.name }),
      director: {
        "@type": "Person",
        name: salthick.film.director.name,
        sameAs: salthick.film.director.socials.map(({ href }) => href),
      },
      thumbnailUrl: `${siteUrl}${salthick.film.poster}`,
      uploadDate: salthick.film.uploadDate,
      embedUrl: salthick.film.embedUrl,
      url: salthick.film.href,
    },
    {
      "@type": "MusicAlbum",
      "@id": `${siteUrl}/#sofianima`,
      name: "SOFIÁNIMA",
      url: "https://owaega.bandcamp.com/album/sofi-nima",
      datePublished: "2026-05-15",
      image: `${siteUrl}/sofianima-cover.webp`,
      numTracks: 9,
      byArtist: { "@id": `${siteUrl}/#carlos-abeijon-martinez` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${siteUrl}/#decay-engine`,
      name: "DECAY ENGINE",
      url: `${siteUrl}/#decay-engine`,
      screenshot: `${siteUrl}/decay-engine-interface.webp?v=044ce44ee95b`,
      downloadUrl: "https://drive.google.com/uc?export=download&id=1Gkpihp_Ts-OL8Fplzio_opn5_t0zv803",
      softwareVersion: "1.0",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "macOS 11 or later",
      description: t("A stereo effect that wears down a clean signal."),
      author: { "@id": `${siteUrl}/#carlos-abeijon-martinez` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${siteUrl}/#browser-mastering`,
      name: "owae.ga Browser Mastering",
      url: `${siteUrl}/#master`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any modern browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      author: { "@id": `${siteUrl}/#carlos-abeijon-martinez` },
    },
  ],
  };
}

export default function SiteLayout({
  children,
  locale,
}: Readonly<{
  children: React.ReactNode;
  locale: SiteLocale;
}>) {
  return (
    <html lang={locale}>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteStructuredData(locale)) }}
        />
      </body>
    </html>
  );
}
