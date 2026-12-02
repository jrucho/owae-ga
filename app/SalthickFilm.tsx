"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { salthick } from "@/lib/salthick";
import { translator } from "@/lib/site-copy";
import type { SiteLocale } from "@/lib/site-language";
import styles from "./SalthickFeature.module.css";

export default function SalthickFilm({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  const [playing, setPlaying] = useState(false);
  const player = useRef<HTMLIFrameElement>(null);
  const { film } = salthick;

  useEffect(() => {
    if (playing) player.current?.focus({ preventScroll: true });
  }, [playing]);

  function playFilm(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setPlaying(true);
  }

  if (playing) {
    return (
      <>
        <div className={`${styles.frame} ${styles.playerFrame}`}>
          <iframe
            ref={player}
            src={`${film.embedUrl}?autoplay=1&playsinline=1`}
            title={locale === "en" ? film.title : `${salthick.title} — ${t("Official film")}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <p className={styles.filmBar}><span>{t("Official film")}</span><span>4K</span></p>
      </>
    );
  }

  return (
    <a className={styles.filmLink} href={film.href} target="_blank" rel="noreferrer" onClick={playFilm}>
      <div className={styles.frame}>
        <Image src={film.poster} width={1280} height={720} alt="" unoptimized />
      </div>
      <span className={styles.filmBar}>
        <span className={styles.playLabel}>
          <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 1l8 5-8 5z" /></svg>
          {t("Play official film")}
        </span>
        <span>4K</span>
      </span>
    </a>
  );
}
