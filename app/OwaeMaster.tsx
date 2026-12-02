import Image from "next/image";
import { translator } from "@/lib/site-copy";
import type { SiteLocale } from "@/lib/site-language";
import styles from "./OwaeMaster.module.css";

const version = "1.4.0";
const releases = "https://github.com/jrucho/owae-master-downloads/releases";
const releaseNotes = `${releases}/tag/v${version}`;
const downloads = `${releases}/download/v${version}`;
const screenshot = "/owae-master-v1.4.0.webp";

const ExternalArrow = () => (
  <svg className="external-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M3 9 9 3M4 3h5v5" />
  </svg>
);

export default function OwaeMaster({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  return (
    <section className={styles.section} id="owae-master" aria-labelledby="owae-master-title" tabIndex={-1}>
      <header className={styles.header}>
        <p className="section-label">{t("MASTERING / STANDALONE APP")}</p>
        <p className={styles.version}>v{version} / {t("Public beta")}</p>
      </header>

      <div className={styles.lead}>
        <div className={styles.copy}>
          <h2 id="owae-master-title">OWAE<br /><span>MASTER.</span></h2>
          <p className={styles.description}>
            {t("Set a loudness target and switch between the original and the master as you work. Save the session as a project to pick up later.")}
          </p>
          <div className={styles.actions}>
            <div>
              <a className="button button-acid" href={`${downloads}/OWAE-Master.zip`} aria-describedby="owae-master-macos-requirements">
                {t("Download for macOS")} <span aria-hidden="true">↓</span>
              </a>
              <p className={styles.requirements} id="owae-master-macos-requirements">{t("Apple Silicon · macOS 14 or later")}</p>
            </div>
            <div>
              <a className="button button-line" href={`${downloads}/OWAE-Master-Windows-x64.zip`} aria-describedby="owae-master-windows-requirements">
                {t("Download for Windows")} <span aria-hidden="true">↓</span>
              </a>
              <p className={styles.requirements} id="owae-master-windows-requirements">{t("Windows 10 (22H2) or 11 · x64")}</p>
            </div>
          </div>
        </div>

        <a className={styles.preview} href={screenshot} target="_blank" rel="noreferrer">
          <Image
            src={screenshot}
            width={1650}
            height={1080}
            alt={t("OWAE Master on macOS showing A/B playback, the waveform, loudness measurements, and mastering controls.")}
            unoptimized
          />
          <span className={styles.previewCaption}>
            <span aria-hidden="true">{t("Standalone app · macOS")}</span>
            <span className={styles.enlarge}>{t("View full size")} <ExternalArrow /></span>
          </span>
          <span className="visually-hidden">{t("(opens in a new tab)")}</span>
        </a>
      </div>

      <div className={styles.notes}>
        <p>{t("macOS: ad hoc signed, not notarized. Windows: unsigned.")}</p>
        <div className={styles.supportLinks}>
          <a href={releaseNotes} target="_blank" rel="noreferrer">{t("Release notes")} <ExternalArrow /></a>
          <a href={`${downloads}/SHA256SUMS.txt`}>{t("SHA-256 checksums")} <ExternalArrow /></a>
        </div>
      </div>
    </section>
  );
}
