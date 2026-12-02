import { NextRequest, NextResponse } from "next/server";
import { isSiteLocale, languageCookie, languagePath, preferredLocale } from "@/lib/site-language";

export function proxy(request: NextRequest) {
  const saved = request.cookies.get(languageCookie)?.value;
  const locale = isSiteLocale(saved) ? saved : preferredLocale(request.headers.get("accept-language"));
  if (locale === "en") return NextResponse.next();

  const destination = request.nextUrl.clone();
  destination.pathname = languagePath(locale);
  const response = NextResponse.redirect(destination, 307);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Vary", "Accept-Language, Cookie");
  return response;
}

export const config = { matcher: ["/"] };
