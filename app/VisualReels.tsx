"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type TouchEvent } from "react";
import { instagramOnlyReels, visualReels } from "@/lib/visual-reels";
import styles from "./VisualReels.module.css";

const instagram = "https://www.instagram.com/owae.ga";
const reelUrl = (code: string) => `${instagram}/reel/${code}/`;
const coverUrl = (code: string) => `/visual-reels/${code}.webp`;
const total = visualReels.length;
const controlsTimeout = 3200;

type Playback = { card: number; reel: number };
type View = "inline" | "fullscreen" | "dialog";

const ExternalArrow = () => (
  <svg className="external-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M3 9 9 3M4 3h5v5" />
  </svg>
);

function ReelFrame({ index }: { index: number }) {
  const code = visualReels[index];
  if (instagramOnlyReels.has(code)) {
    return (
      <a className={styles.reelFallback} href={reelUrl(code)} target="_blank" rel="noreferrer">
        <Image src={coverUrl(code)} width={360} height={640} alt="" unoptimized />
        <span>Watch on Instagram <ExternalArrow /></span>
      </a>
    );
  }
  return (
    <iframe
      key={code}
      src={`https://www.instagram.com/reel/${code}/embed/`}
      title={`Reel ${index + 1} — Instagram player`}
      allow="fullscreen"
      allowFullScreen
    />
  );
}

function ViewerBar({
  index,
  step,
  close,
}: {
  index: number | null;
  step: (direction: number) => void;
  close: () => void;
}) {
  return (
    <div className={styles.viewerBar} data-reel-controls>
      <div className={styles.viewerSteps} role="group" aria-label="Reel navigation">
        <button type="button" aria-label="Previous reel" onClick={() => step(-1)}>←</button>
        <span className={styles.position} aria-live="polite">{index === null ? "" : `${index + 1} / ${total}`}</span>
        <button type="button" aria-label="Next reel" onClick={() => step(1)}>→</button>
      </div>
      {index !== null && (
        <a className={styles.instagramLink} href={reelUrl(visualReels[index])} target="_blank" rel="noreferrer">
          Instagram <ExternalArrow />
        </a>
      )}
      <button type="button" data-exit-viewer onClick={close}>Exit full screen</button>
    </div>
  );
}

export default function VisualReels() {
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
    setView("inline");
    if (playing) {
      const instagramOnly = instagramOnlyReels.has(visualReels[playing.reel]);
      setPlaying(instagramOnly ? null : { card: playing.reel, reel: playing.reel });
      focusCard(playing.reel, instagramOnly ? "a" : "[data-open-viewer]");
    }
  }, [focusCard, playing]);

  useEffect(() => {
    if (view !== "fullscreen") return;
    const exit = () => {
      if (!document.fullscreenElement) returnToStrip();
    };
    document.addEventListener("fullscreenchange", exit);
    return () => document.removeEventListener("fullscreenchange", exit);
  }, [returnToStrip, view]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function openReel(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (instagramOnlyReels.has(visualReels[index])) {
      setPlaying(null);
      return;
    }
    event.preventDefault();
    setPlaying({ card: index, reel: index });
    focusCard(index, "iframe");
  }

  function stopReel(index: number) {
    setPlaying(null);
    focusCard(index, "a");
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
      setView("dialog");
      showControls();
      dialog.current.showModal();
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
    showControls();
    setPlaying((current) => current && { ...current, reel: (current.reel + direction + total) % total });
  }

  function viewerKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }

  function startSwipe(event: TouchEvent<HTMLElement>) {
    showControls();
    const target = event.target as Element;
    const point = event.touches.length === 1 && !target.closest("a, button") ? event.touches[0] : null;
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
    <section className={styles.section} id="visual-reels" aria-labelledby="visual-reels-title">
      <header className={styles.heading}>
        <p className="section-label">VIDEO / VERTICAL</p>
        <h2 id="visual-reels-title">AUDIOVISUAL<br /><span>REELS.</span></h2>
        <div className={styles.browse}>
          <a href={`${instagram}/reels/`} target="_blank" rel="noreferrer">
            View on Instagram <ExternalArrow />
          </a>
          <p>{total} reels · Swipe or scroll <span aria-hidden="true">↔</span></p>
        </div>
      </header>

      <div className={styles.rail} ref={rail} role="region" aria-label="Scroll audiovisual reels horizontally" tabIndex={0}>
        <ol className={styles.cards} role="list">
          {visualReels.map((reel, index) => {
            const label = `Reel ${index + 1}`;
            const poster = <Image src={coverUrl(reel)} width={360} height={640} alt="" unoptimized />;
            const instagramOnly = instagramOnlyReels.has(reel);
            const active = playing?.card === index;
            return (
              <li key={reel} data-reel-index={index}>
                {active ? (
                  <div className={styles.card}>
                    <div className={styles.cover}>
                      {view === "dialog" ? poster : (
                        <div
                          ref={player}
                          className={view === "fullscreen" ? styles.viewer : styles.inlinePlayer}
                          data-controls-hidden={view === "fullscreen" && controlsHidden || undefined}
                          {...(view === "fullscreen" ? viewerInteractions : {})}
                        >
                          <div className={styles.embed}><ReelFrame index={playing.reel} /></div>
                          {view === "fullscreen" && <ViewerBar index={playing.reel} step={step} close={closeViewer} />}
                        </div>
                      )}
                    </div>
                    <div className={styles.cardCopy}>
                      <button type="button" data-open-viewer onClick={() => void openViewer()}>Full screen</button>
                      <a className={styles.instagramLink} href={reelUrl(reel)} target="_blank" rel="noreferrer" aria-label={`Open ${label} on Instagram`}>
                        <ExternalArrow />
                      </a>
                      <button type="button" aria-label={`Close ${label}`} onClick={() => stopReel(index)}>×</button>
                    </div>
                  </div>
                ) : (
                  <a
                    className={styles.card}
                    href={reelUrl(reel)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Watch reel ${index + 1}${instagramOnly ? " on Instagram" : ""}`}
                    onClick={(event) => openReel(event, index)}
                  >
                    <div className={styles.cover}>{poster}</div>
                    <div className={styles.cardCopy}>
                      <span>Watch reel</span>
                      {instagramOnly ? <ExternalArrow /> : (
                        <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                          <path d="M3 1.5v9L10.5 6 3 1.5Z" />
                        </svg>
                      )}
                    </div>
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="Full-screen reel viewer"
        onClose={returnToStrip}
      >
        <div className={styles.viewer} data-controls-hidden={controlsHidden || undefined} {...viewerInteractions}>
          {view === "dialog" && playing && (
            <div className={styles.embed}>
              <ReelFrame index={playing.reel} />
            </div>
          )}
          <ViewerBar index={playing?.reel ?? null} step={step} close={closeViewer} />
        </div>
      </dialog>
    </section>
  );
}
