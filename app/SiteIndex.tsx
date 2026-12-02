"use client";

import { useRef, useState, type MouseEvent } from "react";
import { translator } from "@/lib/site-copy";
import { languageCookie, languagePath, siteLanguages, type SiteLocale } from "@/lib/site-language";
import { numberedSections, type NumberedSectionId } from "@/lib/site-sections";
import styles from "./SiteIndex.module.css";

type IndexLink = { id: string; label: string; number?: string };

function sectionLink(id: NumberedSectionId, label: string = numberedSections[id].label): IndexLink {
  return { id, label, number: numberedSections[id].number };
}

// Follow the reading order on the homepage, including the unnumbered stops.
const links: IndexLink[] = [
  sectionLink("salthick", "SALTHICK"),
  { id: "visual-reels", label: "Visuals" },
  { id: "music", label: "SOFIÁNIMA" },
  sectionLink("tracklist"),
  { id: "books", label: "Books" },
  sectionLink("play", "Play the Browser"),
  { id: "swiss-vj", label: "Swiss VJ" },
  { id: "beatmaker-cues", label: "Beatmaker Cues downloads" },
  { id: "master", label: "Browser Mastering" },
  { id: "owae-master", label: "OWAE Master" },
  sectionLink("about"),
  sectionLink("projects"),
  { id: "decay-engine", label: "DECAY ENGINE" },
  sectionLink("releases"),
  { id: "contact", label: "Contact" },
];

function rememberLanguage(language: SiteLocale) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${languageCookie}=${language}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

function currentDestination() {
  const root = document.documentElement;
  if (window.scrollY <= 2) return "top";
  if (window.scrollY + root.clientHeight >= root.scrollHeight - 2) return "contact";

  const hash = window.location.hash.slice(1);
  let current = "top";
  let nearest = -Infinity;
  for (const { id } of links) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top !== undefined && top <= 24 && (top > nearest || (top === nearest && id === hash))) {
      nearest = top;
      current = id;
    }
  }
  return current;
}

export default function SiteIndex({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  const sheet = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("top");

  function showIndex() {
    if (!sheet.current || sheet.current.open) return;
    setCurrent(currentDestination());
    sheet.current.showModal();
    setOpen(true);
  }

  function closeIndex() {
    sheet.current?.close();
  }

  function chooseLanguage(event: MouseEvent<HTMLAnchorElement>, language: SiteLocale) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    rememberLanguage(language);
    if (language === locale) {
      closeIndex();
      return;
    }
    const hashTarget = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    const visible = hashTarget?.getBoundingClientRect();
    const fragment = visible && visible.top <= 24 && visible.bottom > 24
      ? location.hash : current === "top" ? "" : `#${current}`;
    location.assign(languagePath(language) + fragment);
  }

  return (
    <div className={styles.frame}>
      <button
        type="button"
        className={styles.trigger}
        aria-label={t("Open site index")}
        title={t("Site index")}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="site-index"
        onClick={showIndex}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          <path d="M2 4h2m3 0h11M2 10h2m3 0h11M2 16h2m3 0h8" />
        </svg>
      </button>
      <dialog
        ref={sheet}
        id="site-index"
        className={`site-index ${styles.sheet}`}
        aria-labelledby="site-index-title"
        onClose={() => setOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) closeIndex(); }}
      >
        <div className={styles.titlebar}>
          <p>OWAE.GA / LSN / GAL</p>
          <h2 id="site-index-title">{t("Index")}</h2>
          <button type="button" className={styles.close} aria-label={t("Close site index")} onClick={closeIndex}>
            <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <path d="m4 4 12 12M16 4 4 16" />
            </svg>
          </button>
        </div>
        <nav className={styles.destinations} aria-label={t("Site index")}>
          <ul className={styles.links}>
            {links.map(({ id, label, number }) => (
              <li key={id}>
                <a className={styles.link} href={`#${id}`} aria-current={current === id ? "location" : undefined} onClick={closeIndex}>
                  {number && <span className={styles.number} aria-hidden="true">{`${number} /`}</span>}
                  {t(label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.indexFooter}>
          <a className={`${styles.link} ${styles.back}`} href="#top" aria-label={t("Back to top")} onClick={closeIndex}>
            <span aria-hidden="true">↑</span> {t("Top")}
          </a>
          <nav className={styles.languages} aria-label={t("Choose language")}>
            {siteLanguages.map(({ code, name }) => (
              <a
                key={code}
                className={`${styles.link} ${styles.language}`}
                href={languagePath(code)}
                hrefLang={code}
                lang={code}
                aria-label={name}
                aria-current={code === locale ? "true" : undefined}
                onClick={(event) => chooseLanguage(event, code)}
              >
                {code.toUpperCase()}
              </a>
            ))}
          </nav>
        </div>
      </dialog>
    </div>
  );
}
