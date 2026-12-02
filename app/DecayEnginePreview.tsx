"use client";

import Image from "next/image";
import { useRef } from "react";
import { translator } from "@/lib/site-copy";
import type { SiteLocale } from "@/lib/site-language";
import styles from "./DecayEngine.module.css";

export default function DecayEnginePreview({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <figure className={styles.preview}>
      <button
        type="button"
        className={styles.previewButton}
        aria-label={t("Enlarge the DECAY ENGINE plugin interface")}
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        <Image
          src="/decay-engine-interface.webp?v=044ce44ee95b"
          width={1596}
          height={1198}
          alt={t("DECAY ENGINE interface showing Weight, Damage, Memory, and Distance macros alongside Pressure, Dirt, Decay, Drift, Void, and Ghost processing controls.")}
          unoptimized
        />
      </button>
      <figcaption>{t("DECAY ENGINE / V1 / PLUGIN INTERFACE")}</figcaption>
      <dialog
        ref={dialogRef}
        className={styles.previewDialog}
        aria-label={t("DECAY ENGINE interface preview")}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <form method="dialog" className={styles.previewClose}>
          <button type="submit" autoFocus>{t("Close preview")}</button>
        </form>
        <Image
          src="/decay-engine-interface.webp?v=044ce44ee95b"
          width={1596}
          height={1198}
          alt={t("Full DECAY ENGINE v1 plugin interface.")}
          unoptimized
        />
        <a href="/decay-engine-interface.webp?v=044ce44ee95b" target="_blank" rel="noreferrer">{t("Open full-size image")}</a>
      </dialog>
    </figure>
  );
}
