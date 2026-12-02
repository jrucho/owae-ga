"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { translator } from "@/lib/site-copy";
import type { SiteLocale } from "@/lib/site-language";
import styles from "./BeatmakerCues.module.css";

function screenshot(file: string, width: number, height: number, alt: string) {
  return { src: `/beatmaker-cues/${file}.webp`, width, height, alt };
}

const screens = [
  {
    label: "Cues",
    portrait: screenshot("portrait", 1040, 1932, "Portrait Cue Pads with a waveform, 16 pads, and pitch and loop controls."),
    landscape: screenshot("landscape", 2000, 1395, "Landscape Cue Pads with a playlist beside the waveform and 16 pads."),
  },
  {
    label: "Home",
    portrait: screenshot("portrait-home", 1036, 1928, "Mobile Home with shortcuts, recently played tracks, and Songs to sample."),
    landscape: screenshot("landscape-home", 2000, 1393, "Wide Home layout with a collection sidebar, recent tracks, and Songs to sample."),
  },
  {
    label: "Search",
    portrait: screenshot("portrait-search", 1040, 1928, "Mobile Search showing saved playlists and results for samples."),
    landscape: screenshot("landscape-search", 2000, 1391, "Wide Search layout with saved playlists and a results grid."),
  },
  {
    label: "Library",
    portrait: screenshot("portrait-library", 1038, 1924, "An open playlist in the mobile Library, showing its track list."),
    landscape: screenshot("landscape-library", 2000, 1396, "Wide Library layout with saved playlists shown as cover tiles."),
  },
] as const;

const views = { portrait: "Portrait", landscape: "Landscape" } as const;
type View = keyof typeof views;
const frameRatio = Math.min(...screens.map(({ landscape }) => landscape.width / landscape.height));

export default function BeatmakerCuesPreview({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  const [active, setActive] = useState<View>("landscape");
  const [slide, setSlide] = useState(0);
  const otherView = active === "portrait" ? "landscape" : "portrait";
  const screen = screens[slide];
  const view = screen[active];
  const label = t(screen.label);
  const title = `${label} / ${t(views[active])}`;
  const ratios = {
    "--portrait-ratio": screen.portrait.width / screen.portrait.height,
    "--landscape-ratio": screen.landscape.width / screen.landscape.height,
    "--frame-ratio": frameRatio,
  } as CSSProperties;
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <figure className={styles.preview} data-view={active} style={ratios}>
      <div className={styles.previewStage}>
        <button
          type="button"
          className={styles.imageTrigger}
          aria-label={t("Enlarge Beatmaker Cues: {title}", { title })}
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <Image src={view.src} width={view.width} height={view.height} alt={t(view.alt)} unoptimized />
        </button>
      </div>
      <dialog
        ref={dialog}
        className={styles.dialog}
        data-view={active}
        aria-label={t("Beatmaker Cues preview: {title}", { title })}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className={styles.dialogBar}>
          <p>{label}</p>
          <form method="dialog">
            <button type="submit" autoFocus>{t("Close preview")}</button>
          </form>
        </div>
        <Image src={view.src} width={view.width} height={view.height} alt={t(view.alt)} unoptimized />
        <a className={styles.textLink} href={view.src} target="_blank" rel="noreferrer">{t("Open full-size image")}</a>
      </dialog>
      <figcaption className={styles.previewMeta}>
        <span className={styles.previewCaption} aria-live="polite">{`${label} · ${slide + 1}/${screens.length}`}</span>
        <div className={styles.previewTools}>
          <button type="button" aria-label={t("Next screenshot")} onClick={() => setSlide((current) => (current + 1) % screens.length)}>
            {t("Next")} <span aria-hidden="true">→</span>
          </button>
          <button type="button" className={styles.orientationSwitch} onClick={() => setActive(otherView)}>
            {t(`${views[otherView]} view`)} <span aria-hidden="true">⇄</span>
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
