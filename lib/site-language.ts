export const siteLanguages = [
  { code: "en", name: "English" },
  { code: "fr", name: "Français" },
  { code: "gl", name: "Galego" },
  { code: "es", name: "Español" },
] as const;

export type SiteLocale = (typeof siteLanguages)[number]["code"];
export const languageCookie = "owae-language";
export const siteUrl = "https://owae.ga";

export function isSiteLocale(code: string | null | undefined): code is SiteLocale {
  return siteLanguages.some((language) => language.code === code);
}

export function languagePath(locale: SiteLocale) {
  return locale === "en" ? "/" : `/${locale}`;
}

export function beatmakerWebPath(locale: SiteLocale) {
  return locale === "en" ? "/Beatmaker_Cues.html" : `/Beatmaker_Cues.html?lang=${locale}`;
}

export const languageAlternates = {
  ...Object.fromEntries(siteLanguages.map(({ code }) => [code, languagePath(code)])),
  "x-default": "/",
};

export function preferredLocale(header: string | null): SiteLocale {
  const choices = (header ?? "").split(",").flatMap((value) => {
    const [range, ...params] = value.trim().toLowerCase().split(";");
    const locale = range.split("-")[0];
    const weight = params.map((parameter) => parameter.trim()).find((parameter) => parameter.startsWith("q="));
    const quality = weight === undefined ? 1 : Number(weight.slice(2));
    return isSiteLocale(locale) && quality > 0 && quality <= 1 ? [{ locale, quality }] : [];
  });
  return choices.sort((a, b) => b.quality - a.quality)[0]?.locale ?? "en";
}

export function localDate(locale: SiteLocale, date: string, day = true) {
  if (locale === "en") return date;
  // The feeds provide calendar dates, not local midnight timestamps.
  const fromFeed = /^(?:\d{1,2} )?[a-z]{3,4} \d{4}$/i.test(date);
  const value = Date.parse(fromFeed ? `${date} UTC` : date);
  if (!Number.isFinite(value)) return date;
  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC", month: "short", year: "numeric", ...(day ? { day: "numeric" } : {}),
  }).format(value);
}
