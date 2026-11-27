"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import styles from "./BeatmakerCues.module.css";

const views = {
  portrait: {
    label: "Portrait",
    title: "Cue Pads / Portrait",
    src: "/beatmaker-cues/portrait.webp",
    width: 1040,
    height: 1932,
    alt: "Beatmaker Cues in portrait, showing a waveform, 16 pads, and pitch and loop controls.",
  },
  landscape: {
    label: "Landscape",
    title: "Cue Pads / Landscape",
    src: "/beatmaker-cues/landscape.webp",
    width: 2000,
    height: 1395,
    alt: "Beatmaker Cues in landscape, showing a playlist beside the 16 pads, waveform, and pitch and loop controls.",
  },
  desktop: {
    label: "Desktop",
    title: "Full desktop studio / experimental",
    src: "/beatmaker-cues/desktop.webp",
    width: 1920,
    height: 1211,
    alt: "The separate Beatmaker Cues desktop studio with a track library, cue pads, and a timeline.",
  },
} as const;

type View = keyof typeof views;
const viewOrder: View[] = ["portrait", "landscape", "desktop"];
const landscapeMedia = "(min-width: 761px), (orientation: landscape) and (min-width: 600px)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(landscapeMedia);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function isLandscape() {
  return window.matchMedia(landscapeMedia).matches;
}

export default function BeatmakerCuesPreview() {
  const [selection, setSelection] = useState<View | null>(null);
  const wide = useSyncExternalStore(subscribe, isLandscape, () => false);
  const active = selection ?? (wide ? "landscape" : "portrait");
  const view = views[active];
  const fallback = selection ? view : views.portrait;
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <figure className={styles.preview} data-view={selection ?? "auto"}>
      <div className={styles.previewStage}>
        <button
          type="button"
          className={styles.imageTrigger}
          aria-label={`Enlarge Beatmaker Cues: ${view.title}`}
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <picture>
            {selection === null && (
              <source
                media={landscapeMedia}
                srcSet={views.landscape.src}
                width={views.landscape.width}
                height={views.landscape.height}
              />
            )}
            <Image src={fallback.src} width={fallback.width} height={fallback.height} alt={view.alt} unoptimized />
          </picture>
        </button>
      </div>
      <div className={styles.switcher} role="group" aria-label="Beatmaker Cues screenshot view">
        {viewOrder.map((key) => (
          <button key={key} type="button" aria-pressed={active === key} onClick={() => setSelection(key)}>
            {views[key].label}
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className={styles.dialog}
        data-view={active}
        aria-label={`Beatmaker Cues preview: ${view.title}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className={styles.dialogBar}>
          <p>{view.title}</p>
          <form method="dialog">
            <button type="submit" autoFocus>Close preview</button>
          </form>
        </div>
        <Image src={view.src} width={view.width} height={view.height} alt={view.alt} unoptimized />
        <a href={view.src} target="_blank" rel="noreferrer">Open full-size image</a>
      </dialog>
      <figcaption className={styles.previewCaption}>
        {active === "desktop" ? "Full desktop studio · Experimental" : "Cue pads · Example library shown"}
      </figcaption>
    </figure>
  );
}
