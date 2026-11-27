"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import styles from "./BeatmakerCues.module.css";

function screenshot(file: string, width: number, height: number, alt: string) {
  return { src: `/beatmaker-cues/${file}.webp`, width, height, alt };
}

const screens = {
  home: {
    label: "Home",
    portrait: screenshot("portrait-home", 1036, 1928, "Mobile Home with shortcuts, recently played tracks, and Songs to sample."),
    landscape: screenshot("landscape-home", 2000, 1393, "Wide Home layout with a collection sidebar, recent tracks, and Songs to sample."),
  },
  search: {
    label: "Search",
    portrait: screenshot("portrait-search", 1040, 1928, "Mobile Search showing saved playlists and results for samples."),
    landscape: screenshot("landscape-search", 2000, 1391, "Wide Search layout with saved playlists and a results grid."),
  },
  library: {
    label: "Library",
    portrait: screenshot("portrait-library", 1038, 1924, "An open playlist in the mobile Library, showing its track list."),
    landscape: screenshot("landscape-library", 2000, 1396, "Wide Library layout with saved playlists shown as cover tiles."),
  },
  cues: {
    label: "Cues",
    portrait: screenshot("portrait", 1040, 1932, "Mobile Cue Pads with a waveform, 16 pads, and pitch and loop controls."),
    landscape: screenshot("landscape", 2000, 1395, "Wide Cue Pads layout with a playlist beside the waveform and 16 pads."),
  },
} as const;

const desktop = screenshot("desktop", 1920, 1213, "The separate Beatmaker Cues desktop studio with a cover library, cue pads, and timeline.");
const views = { portrait: "Portrait", landscape: "Landscape", desktop: "Desktop" } as const;
type View = keyof typeof views;
type Screen = keyof typeof screens;
const viewOrder: View[] = ["portrait", "landscape", "desktop"];
const screenOrder: Screen[] = ["home", "search", "library", "cues"];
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
  const [screen, setScreen] = useState<Screen>("cues");
  const wide = useSyncExternalStore(subscribe, isLandscape, () => false);
  const active = selection ?? (wide ? "landscape" : "portrait");
  const currentScreen = screens[screen];
  const view = active === "desktop" ? desktop : currentScreen[active];
  const fallback = selection === null ? currentScreen.portrait : view;
  const title = active === "desktop" ? "Full desktop studio / experimental" : `${currentScreen.label} / ${views[active]}`;
  const ratios = {
    "--portrait-ratio": currentScreen.portrait.width / currentScreen.portrait.height,
    "--landscape-ratio": currentScreen.landscape.width / currentScreen.landscape.height,
    "--desktop-ratio": desktop.width / desktop.height,
  } as CSSProperties;
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <figure className={styles.preview} data-view={selection ?? "auto"} style={ratios}>
      <div className={styles.previewStage}>
        <button
          type="button"
          className={styles.imageTrigger}
          aria-label={`Enlarge Beatmaker Cues: ${title}`}
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <picture>
            {selection === null && (
              <source
                media={landscapeMedia}
                srcSet={currentScreen.landscape.src}
                width={currentScreen.landscape.width}
                height={currentScreen.landscape.height}
              />
            )}
            <Image src={fallback.src} width={fallback.width} height={fallback.height} alt={view.alt} unoptimized />
          </picture>
        </button>
      </div>
      <div className={styles.switcher} role="group" aria-label="Beatmaker Cues screenshot view">
        {viewOrder.map((key) => (
          <button key={key} type="button" aria-pressed={active === key} onClick={() => setSelection(key)}>
            {views[key]}
          </button>
        ))}
      </div>
      {active === "desktop" ? (
        <div className={styles.screenControls}>
          <a href="#beatmaker-studio-downloads">Experimental studio downloads <span aria-hidden="true">↓</span></a>
        </div>
      ) : (
        <div className={styles.screenControls} role="group" aria-label="Beatmaker Cues mobile screens">
          {screenOrder.map((key) => (
            <button key={key} type="button" aria-pressed={screen === key} onClick={() => setScreen(key)}>
              {screens[key].label}
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={dialog}
        className={styles.dialog}
        data-view={active}
        aria-label={`Beatmaker Cues preview: ${title}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className={styles.dialogBar}>
          <p>{title}</p>
          <form method="dialog">
            <button type="submit" autoFocus>Close preview</button>
          </form>
        </div>
        <Image src={view.src} width={view.width} height={view.height} alt={view.alt} unoptimized />
        <a href={view.src} target="_blank" rel="noreferrer">Open full-size image</a>
      </dialog>
      <figcaption className={styles.previewCaption}>
        {active === "desktop" ? "Full desktop studio · Experimental" : `${currentScreen.label} · Example library shown`}
      </figcaption>
    </figure>
  );
}
