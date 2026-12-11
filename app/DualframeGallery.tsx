"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type UIEvent } from "react";
import { translator } from "@/lib/site-copy";
import type { SiteLocale } from "@/lib/site-language";
import styles from "./DualframeGallery.module.css";
import reelStyles from "./VisualReels.module.css";

const frames = [
  { description: "A door handle and its shadow on the DUALFRAME cover.", motion: false },
  { description: "Motion: an open hand seen from shifting angles.", motion: true },
  { description: "Motion mode in DUALFRAME, aimed at a table.", motion: true },
  { description: "Exposure: two views of a room overlaid.", motion: true },
  { description: "Exposure mode in DUALFRAME, blending two views live.", motion: true },
  { description: "Capture: a hand holding a small cup.", motion: false },
  { description: "Dual Capture: two views of the same table in the camera preview.", motion: true },
  { description: "A glass on a table in the Motion preview.", motion: false },
  { description: "DUALFRAME logo and Coming soon to TestFlight.", motion: true },
];
const sourcePost = "https://www.instagram.com/p/Dgzo5heiPVL/";
const assetDirectory = "/dualframe/study-001";
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(update: () => void) {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", update);
  return () => preference.removeEventListener("change", update);
}

function prefersReducedMotion() {
  return window.matchMedia(motionQuery).matches;
}

export default function DualframeGallery({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  const rail = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);
  const [aligned, setAligned] = useState(true);
  const [inView, setInView] = useState(false);
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const reduceMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, () => true);
  const motionEnabled = motionOverride ?? !reduceMotion;
  const motionLabel = t(motionEnabled ? "Pause motion" : "Enable motion");
  const series = t("Photographic Studies / 001");

  useEffect(() => {
    const track = rail.current;
    if (!track) return;

    let visible = false;
    const updateVisibility = () => setInView(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .5;
      updateVisibility();
    }, { threshold: .5 });
    observer.observe(track);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  function goTo(index: number) {
    const slide = rail.current?.children[index] as HTMLElement | undefined;
    if (slide) rail.current?.scrollTo({ left: slide.offsetLeft, behavior: "instant" });
  }

  function updatePosition(event: UIEvent<HTMLOListElement>) {
    const track = event.currentTarget;
    const step = (track.children[1] as HTMLElement).offsetLeft;
    if (!step) return;

    const index = Math.max(0, Math.min(frames.length - 1, Math.round(track.scrollLeft / step)));
    const slide = track.children[index] as HTMLElement;
    const settled = Math.abs(track.scrollLeft - slide.offsetLeft) <= 2;
    setAligned(settled);
    if (settled) setCurrent(index);
  }

  function handleKeys(event: KeyboardEvent<HTMLOListElement>) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    goTo(current + (event.key === "ArrowLeft" ? -1 : 1));
  }

  return (
    <section className={reelStyles.section} id="dualframe" aria-labelledby="dualframe-title" tabIndex={-1}>
      <header className={styles.heading}>
        <h2 className="section-label" id="dualframe-title">{series}</h2>
      </header>

      <ol
        className={styles.rail}
        id="dualframe-slides"
        ref={rail}
        role="list"
        aria-labelledby="dualframe-title"
        tabIndex={0}
        onScroll={updatePosition}
        onKeyDown={handleKeys}
      >
        {frames.map(({ description, motion }, index) => {
          const name = String(index + 1).padStart(2, "0");
          const poster = `${assetDirectory}/${name}.webp`;
          return (
            <li className={styles.slide} key={description}>
              <Image className={styles.media} src={poster} width={1080} height={1350} alt={t(description)} unoptimized />
              {motion && motionEnabled && inView && aligned && current === index && (
                <video
                  className={`${styles.media} ${styles.clip}`}
                  src={`${assetDirectory}/${name}.mp4`}
                  poster={poster}
                  aria-hidden="true"
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              )}
            </li>
          );
        })}
      </ol>

      <div className={styles.footer}>
        <a className={styles.source} href={sourcePost} target="_blank" rel="noreferrer">
          {t("View original post")}
          <svg className="external-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
            <path d="M3 9 9 3M4 3h5v5" />
          </svg>
        </a>
        <div className={styles.controls}>
          <button type="button" aria-label={motionLabel} title={motionLabel} onClick={() => setMotionOverride(!motionEnabled)}>
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d={motionEnabled ? "M4 2h3v12H4zm5 0h3v12H9z" : "M5 2v12l10-6L5 2Z"} />
            </svg>
          </button>
          <button type="button" aria-label={t("Previous frame")} aria-controls="dualframe-slides" disabled={current === 0} onClick={() => goTo(current - 1)}>←</button>
          <span className={styles.position} role="status">
            <span aria-hidden="true">{String(current + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}</span>
            <span className="visually-hidden">{t("Frame {number} of {total}", { number: current + 1, total: frames.length })}</span>
          </span>
          <button type="button" aria-label={t("Next frame")} aria-controls="dualframe-slides" disabled={current === frames.length - 1} onClick={() => goTo(current + 1)}>→</button>
        </div>
      </div>
    </section>
  );
}
