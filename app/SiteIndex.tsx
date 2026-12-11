"use client";

import { useRef, useState, type MouseEvent } from "react";
import { translator } from "@/lib/site-copy";
import { languageCookie, languagePath, siteLanguages, type SiteLocale } from "@/lib/site-language";
import styles from "./SiteIndex.module.css";

type IndexGroup = {
  heading: string;
  links: { id: string; label: string }[];
};

// These groups describe subjects; the numbered sequence belongs to the page.
const groups: IndexGroup[] = [
  {
    heading: "Music",
    links: [
      { id: "salthick", label: "SALTHICK" },
      { id: "music", label: "SOFIÁNIMA" },
      { id: "releases", label: "Recent releases" },
    ],
  },
  {
    heading: "Images and books",
    links: [
      { id: "visual-reels", label: "Audiovisual Reels" },
      { id: "dualframe", label: "DUALFRAME" },
      { id: "books", label: "Recent books" },
    ],
  },
  {
    heading: "Tools",
    links: [
      { id: "play", label: "Play the Browser" },
      { id: "swiss-vj", label: "Swiss VJ" },
      { id: "beatmaker-cues", label: "Beatmaker Cues downloads" },
      { id: "master", label: "Browser Mastering" },
      { id: "owae-master", label: "OWAE Master" },
      { id: "decay-engine", label: "DECAY ENGINE" },
      { id: "projects", label: "All projects" },
    ],
  },
  {
    heading: "Info",
    links: [
      { id: "about", label: "About" },
      { id: "contact", label: "Contact" },
    ],
  },
];

const destinations = [...groups.flatMap(({ links }) => links.map(({ id }) => id)), "tracklist"];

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
  for (const id of destinations) {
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
  const activeLink = current === "tracklist" ? "music" : current;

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
          {groups.map(({ heading, links }) => {
            const groupId = `index-group-${links[0].id}`;
            return (
              <div key={groupId}>
                <h3 className={styles.groupLabel} id={groupId}>{t(heading)}</h3>
                <ul className={styles.links} aria-labelledby={groupId}>
                  {links.map(({ id, label }) => (
                    <li key={id}>
                      <a className={styles.link} href={`#${id}`} aria-current={activeLink === id ? "location" : undefined} onClick={closeIndex}>
                        {t(label)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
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
