"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { flushSync } from "react-dom";
import { playableReels } from "@/lib/visual-reels";
import { translator } from "@/lib/site-copy";
import type { SiteLocale } from "@/lib/site-language";
import styles from "./VisualReels.module.css";

const instagram = "https://www.instagram.com/owae.ga";
const reelUrl = (code: string) => `${instagram}/reel/${code}/`;
const coverUrl = (code: string) => `/visual-reels/${code}.webp`;
const videoUrl = (code: string) => `/visual-reels/${code}.mp4`;
const total = playableReels.length;
const controlsTimeout = 3200;

type Playback = { card: number; reel: number };
type View = "inline" | "fullscreen" | "dialog";
type Progress = { time: number; playing: boolean };

function progressOf(video: HTMLVideoElement | null | undefined): Progress {
  return { time: video?.currentTime ?? 0, playing: !!video && !video.paused && !video.ended };
}

function startVideo(video: HTMLVideoElement | null | undefined, progress: Progress = { time: 0, playing: true }) {
  if (!video) return;
  if (progress.time > 0) video.currentTime = progress.time;
  if (progress.playing) void video.play().catch(() => {});
}

const ExternalArrow = () => (
  <svg className="external-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M3 9 9 3M4 3h5v5" />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M5 2v12l10-6L5 2Z" />
  </svg>
);

const FullscreenIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M6 2H2v4m8-4h4v4M2 10v4h4m8-4v4h-4" />
  </svg>
);

function ReelMedia({ index, locale }: { index: number; locale: SiteLocale }) {
  const code = playableReels[index];
  return (
    <video
      key={code}
      src={videoUrl(code)}
      poster={coverUrl(code)}
      aria-label={translator(locale)("Reel {number} video", { number: index + 1 })}
      controls
      controlsList="nofullscreen"
      playsInline
      preload="metadata"
    />
  );
}

function ViewerBar({
  index,
  step,
  close,
  locale,
}: {
  index: number | null;
  step: (direction: number) => void;
  close: () => void;
  locale: SiteLocale;
}) {
  const t = translator(locale);
  return (
    <div className={styles.viewerBar} data-reel-controls>
      <div className={styles.viewerSteps} role="group" aria-label={t("Reel navigation")}>
        <button type="button" aria-label={t("Previous reel")} onClick={() => step(-1)}>←</button>
        <span className={styles.position} aria-live="polite">{index === null ? "" : `${index + 1} / ${total}`}</span>
        <button type="button" aria-label={t("Next reel")} onClick={() => step(1)}>→</button>
      </div>
      <div className={styles.viewerActions}>
        {index !== null && (
          <a className={styles.watch} href={reelUrl(playableReels[index])} target="_blank" rel="noreferrer" aria-label={t("Watch Reel {number} on Instagram (opens in a new tab)", { number: index + 1 })}>
            {t("Watch reel")} <ExternalArrow />
          </a>
        )}
        <button type="button" data-exit-viewer aria-label={t("Exit full screen")} title={t("Exit full screen")} onClick={close}>×</button>
      </div>
    </div>
  );
}

export default function VisualReels({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  const rail = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [playing, setPlaying] = useState<Playback | null>(null);
  const [view, setView] = useState<View>("inline");
  const [controlsHidden, setControlsHidden] = useState(false);

  const focusCard = useCallback((index: number, selector: string) => {
    requestAnimationFrame(() => {
      const card = rail.current?.querySelector(`[data-reel-index="${index}"]`);
      card?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      card?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    });
  }, []);

  const showControls = useCallback(() => {
    window.clearTimeout(timer.current);
    setControlsHidden(false);
    timer.current = window.setTimeout(() => setControlsHidden(true), controlsTimeout);
  }, []);

  const returnToStrip = useCallback(() => {
    window.clearTimeout(timer.current);
    const video = (view === "dialog" ? dialog.current : player.current)?.querySelector("video");
    const progress = progressOf(video);
    const current = playing?.reel;
    flushSync(() => {
      setView("inline");
      setPlaying(current === undefined ? null : { card: current, reel: current });
    });
    if (current !== undefined) {
      const inlineVideo = player.current?.querySelector("video");
      if (inlineVideo !== video) startVideo(inlineVideo, progress);
      focusCard(current, "[data-open-viewer]");
    }
  }, [focusCard, playing, view]);

  useEffect(() => {
    if (view !== "fullscreen") return;
    const exit = () => {
      if (!document.fullscreenElement) returnToStrip();
    };
    document.addEventListener("fullscreenchange", exit);
    return () => document.removeEventListener("fullscreenchange", exit);
  }, [returnToStrip, view]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function playReel(index: number) {
    flushSync(() => setPlaying({ card: index, reel: index }));
    startVideo(player.current?.querySelector("video"));
    focusCard(index, "video");
  }

  async function openViewer() {
    const element = player.current;
    if (!element) return;
    if (document.fullscreenEnabled && element.requestFullscreen) {
      try {
        await element.requestFullscreen();
        if (document.fullscreenElement === element) {
          setView("fullscreen");
          showControls();
          requestAnimationFrame(() => element.querySelector<HTMLElement>("[data-exit-viewer]")?.focus({ preventScroll: true }));
          return;
        }
      } catch {}
    }
    if (player.current === element && dialog.current?.showModal) {
      const progress = progressOf(element.querySelector("video"));
      flushSync(() => setView("dialog"));
      showControls();
      dialog.current.showModal();
      startVideo(dialog.current.querySelector("video"), progress);
    }
  }

  function closeViewer() {
    if (view === "dialog") {
      dialog.current?.close();
    } else if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
  }

  function step(direction: number) {
    if (!playing) return;
    showControls();
    flushSync(() => setPlaying({ ...playing, reel: (playing.reel + direction + total) % total }));
    startVideo((view === "dialog" ? dialog.current : player.current)?.querySelector("video"));
  }

  function viewerKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLVideoElement || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }

  function startSwipe(event: TouchEvent<HTMLElement>) {
    showControls();
    const target = event.target;
    const point = event.touches.length === 1 && target instanceof Element && !target.closest("a, button") ? event.touches[0] : null;
    if (point && target instanceof HTMLVideoElement && target.getBoundingClientRect().bottom - point.clientY < 44) {
      touchStart.current = null;
      return;
    }
    touchStart.current = point ? { x: point.clientX, y: point.clientY } : null;
  }

  function endSwipe(event: TouchEvent<HTMLElement>) {
    const start = touchStart.current;
    const point = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !point) return;
    const dx = point.clientX - start.x;
    const dy = point.clientY - start.y;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  }

  const viewerInteractions = {
    onPointerMove: showControls,
    onPointerDown: showControls,
    onFocusCapture: showControls,
    onKeyDown: viewerKeys,
    onTouchStart: startSwipe,
    onTouchEnd: endSwipe,
    onTouchCancel: () => { touchStart.current = null; },
  };

  return (
    <section className={styles.section} id="visual-reels" aria-labelledby="visual-reels-title" tabIndex={-1}>
      <header className={styles.heading}>
        <div>
          <p className="section-label">{t("VIDEO / VERTICAL")}</p>
          <h2 id="visual-reels-title">{t("AUDIOVISUAL")} <span>{t("REELS.")}</span></h2>
        </div>
        <p className={styles.browse}>{t("Swipe or scroll")} <span aria-hidden="true">↔</span></p>
      </header>

      <div className={styles.rail} ref={rail} role="region" aria-label={t("Scroll audiovisual reels horizontally")} tabIndex={0}>
        <ol className={styles.cards} role="list">
          {playableReels.map((reel, index) => {
            const number = index + 1;
            const poster = <Image src={coverUrl(reel)} width={540} height={960} alt="" unoptimized />;
            const active = playing?.card === index;
            return (
              <li key={reel} className={styles.card} data-reel-index={index}>
                <div className={styles.cover}>
                  {active && view !== "dialog" ? (
                    <div
                      ref={player}
                      className={view === "fullscreen" ? styles.viewer : styles.inlinePlayer}
                      data-controls-hidden={(view === "fullscreen" && controlsHidden) || undefined}
                      {...(view === "fullscreen" ? viewerInteractions : {})}
                    >
                      <div className={styles.media}><ReelMedia index={playing.reel} locale={locale} /></div>
                      {view === "fullscreen" && <ViewerBar index={playing.reel} step={step} close={closeViewer} locale={locale} />}
                    </div>
                  ) : active ? poster : (
                    <button type="button" className={styles.play} aria-label={t("Play Reel {number} here", { number })} onClick={() => playReel(index)}>
                      {poster}
                      <span><PlayIcon /></span>
                    </button>
                  )}
                </div>
                <div className={styles.cardCopy}>
                  <a
                    className={styles.watch}
                    href={reelUrl(reel)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t("Watch Reel {number} on Instagram (opens in a new tab)", { number })}
                  >
                    <span>{t("Watch reel")}</span><ExternalArrow />
                  </a>
                  {active && (
                    <button type="button" className={styles.expand} data-open-viewer aria-label={t("Full screen")} title={t("Full screen")} onClick={() => void openViewer()}>
                      <FullscreenIcon />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={t("Full-screen reel viewer")}
        onClose={returnToStrip}
      >
        <div className={styles.viewer} data-controls-hidden={controlsHidden || undefined} {...viewerInteractions}>
          {view === "dialog" && playing && (
            <div className={styles.media}>
              <ReelMedia index={playing.reel} locale={locale} />
            </div>
          )}
          <ViewerBar index={playing?.reel ?? null} step={step} close={closeViewer} locale={locale} />
        </div>
      </dialog>
    </section>
  );
}
