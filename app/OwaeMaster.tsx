import Image from "next/image";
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

export default function OwaeMaster() {
  return (
    <section className={styles.section} id="owae-master" aria-labelledby="owae-master-title">
      <header className={styles.header}>
        <p className="section-label">MASTERING / STANDALONE &amp; VST3</p>
        <p className={styles.version}>v{version} / Public beta</p>
      </header>

      <div className={styles.lead}>
        <div className={styles.copy}>
          <h2 id="owae-master-title">OWAE<br /><span>MASTER.</span></h2>
          <p className={styles.description}>
            Compare your original and master, set loudness targets, and save projects in the standalone app. Use the VST3 to master directly in your DAW.
          </p>
          <p className={styles.requirements} id="owae-master-requirements">Apple Silicon · macOS 14 or later</p>
          <div className={styles.actions}>
            <a className="button button-acid" href={`${downloads}/OWAE-Master.zip`} aria-describedby="owae-master-requirements">
              Download app <span aria-hidden="true">↓</span>
            </a>
            <a className="button button-line" href={`${downloads}/OWAE-Master-VST3.zip`} aria-describedby="owae-master-requirements">
              Download VST3 <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <a className={styles.preview} href={screenshot} target="_blank" rel="noreferrer">
          <Image
            src={screenshot}
            width={1650}
            height={1080}
            alt="OWAE Master standalone app showing A/B playback, the waveform, loudness measurements, and mastering controls."
            unoptimized
          />
          <span className={styles.previewCaption}>
            <span aria-hidden="true">Standalone app</span>
            <span className={styles.enlarge}>View full size <ExternalArrow /></span>
          </span>
          <span className="visually-hidden">(opens in a new tab)</span>
        </a>
      </div>

      <div className={styles.notes}>
        <p>Both ZIPs are ad hoc signed, not notarized.</p>
        <div className={styles.supportLinks}>
          <a href={releaseNotes} target="_blank" rel="noreferrer">Release notes <ExternalArrow /></a>
          <a href={`${downloads}/SHA256SUMS.txt`}>SHA-256 checksums <ExternalArrow /></a>
        </div>
      </div>
    </section>
  );
}
