import {
  beatmakerAsset,
  beatmakerBuild,
  beatmakerEditions,
  beatmakerRelease,
  beatmakerRepository,
  type BeatmakerPlatform,
} from "@/lib/beatmaker-cues";
import BeatmakerCuesPreview from "./BeatmakerCuesPreview";
import styles from "./BeatmakerCues.module.css";

const workflow = [
  ["01 / FIND", "Search for a track or bring your own audio."],
  ["02 / MARK", "Save cue points and one-shots across banks of 16 pads."],
  ["03 / PLAY", "Loop, change pitch or speed, and play by touch, keyboard, or MIDI."],
];

const ExternalArrow = () => (
  <svg className="external-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M3 9 9 3M4 3h5v5" />
  </svg>
);

function PlatformDownloads({ platform }: { platform: BeatmakerPlatform }) {
  const title = (
    <span className={styles.platformName}>
      <strong>{platform.name}</strong>
      <small>{platform.detail}</small>
    </span>
  );

  if (platform.downloads.length === 1 && !platform.note) {
    return (
      <a className={`${styles.platformControl} ${styles.directDownload}`} href={beatmakerAsset(platform.downloads[0].file)}>
        {title}
        <span className="visually-hidden">Download {platform.downloads[0].label}</span>
        <ExternalArrow />
      </a>
    );
  }

  return (
    <details className={styles.platform}>
      <summary className={styles.platformControl}>
        {title}
        <svg className={styles.chevron} viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="M2 4l4 4 4-4" />
        </svg>
      </summary>
      <div className={styles.platformBody}>
        {platform.note && <p>{platform.note}</p>}
        <ul>
          {platform.downloads.map(({ label, file }) => (
            <li key={file}>
              <a href={beatmakerAsset(file)}>{label} <ExternalArrow /></a>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

export default function BeatmakerCues() {
  return (
    <section className={styles.section} id="beatmaker-cues" aria-labelledby="beatmaker-title">
      <header className={styles.header}>
        <p className="section-label">TOOLS / DOWNLOADABLE INSTRUMENT</p>
        <p className={styles.version}>{beatmakerBuild} / MOBILE · STANDALONE · PLUG-INS</p>
      </header>

      <div className={styles.lead}>
        <div className={styles.copy}>
          <h2 id="beatmaker-title">BEATMAKER<br /><span>CUES.</span></h2>
          <p className={styles.tagline}>Find a sound. Mark a cue. Play it.</p>
          <p className={styles.description}>
            Turn tracks into playable pads. Play by touch on your phone or tablet,
            use the standalone app, or bring the pads into your DAW.
          </p>
          <div className={styles.actions}>
            <a className="button button-acid" href="#beatmaker-downloads">Choose a download <span aria-hidden="true">↓</span></a>
            <a className="button button-line" href="/Beatmaker_Cues.html" target="_blank" rel="noreferrer">Try in browser <ExternalArrow /></a>
          </div>
        </div>
        <BeatmakerCuesPreview />
      </div>

      <dl className={styles.workflow}>
        {workflow.map(([label, description]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>

      <section className={styles.downloads} id="beatmaker-downloads" aria-labelledby="beatmaker-downloads-title">
        <header className={styles.downloadHeading}>
          <div>
            <p className="section-label">APPS / PLUG-INS</p>
            <h3 id="beatmaker-downloads-title">Choose your edition.</h3>
          </div>
          <a href={`${beatmakerRepository}/releases/latest`} target="_blank" rel="noreferrer">Latest release on GitHub <ExternalArrow /></a>
        </header>
        <div className={styles.editions}>
          {beatmakerEditions.map((edition) => (
            <article className={styles.edition} id={`beatmaker-${edition.id}-downloads`} key={edition.id}>
              <header className={styles.editionHeading}>
                <p className="section-label">{edition.label}</p>
                <h4>{edition.title}</h4>
                <p>{edition.description}</p>
              </header>
              <div className={styles.platforms}>
                {edition.platforms.map((platform) => <PlatformDownloads key={platform.name} platform={platform} />)}
              </div>
            </article>
          ))}
        </div>
        <div className={styles.downloadNotes}>
          <p>Downloads are hosted on GitHub. macOS builds are not notarized; check the release notes for first launch.</p>
          <div>
            <a href="#beatmaker-studio-downloads">Experimental studio <span aria-hidden="true">↑</span></a>
            <a href={beatmakerRelease} target="_blank" rel="noreferrer">Install notes <ExternalArrow /></a>
            <a href={beatmakerAsset(`SHA256SUMS-${beatmakerBuild}.txt`)} target="_blank" rel="noreferrer">Checksums <ExternalArrow /></a>
            <a href={beatmakerRepository} target="_blank" rel="noreferrer">Source &amp; credits <ExternalArrow /></a>
          </div>
        </div>
      </section>
    </section>
  );
}
