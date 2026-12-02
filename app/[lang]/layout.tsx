import { notFound } from "next/navigation";
import SiteLayout, { siteMetadata } from "../SiteLayout";
import { isSiteLocale, siteLanguages } from "@/lib/site-language";

type Params = Promise<{ lang: string }>;
export const dynamicParams = false;

export function generateStaticParams() {
  return siteLanguages.filter(({ code }) => code !== "en").map(({ code }) => ({ lang: code }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isSiteLocale(lang) || lang === "en") notFound();
  return siteMetadata(lang);
}

export default async function Layout({ params, children }: { params: Params; children: React.ReactNode }) {
  const { lang } = await params;
  if (!isSiteLocale(lang) || lang === "en") notFound();
  return <SiteLayout locale={lang}>{children}</SiteLayout>;
}
