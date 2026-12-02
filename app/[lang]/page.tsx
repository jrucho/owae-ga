import { notFound } from "next/navigation";
import HomePage from "../HomePage";
import { isSiteLocale } from "@/lib/site-language";

export const revalidate = 21600;

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSiteLocale(lang) || lang === "en") notFound();
  return <HomePage locale={lang} />;
}
