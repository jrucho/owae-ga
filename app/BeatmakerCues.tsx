import {
  beatmakerAsset,
  beatmakerBuild,
  beatmakerChromeRepository,
  beatmakerEditions,
  beatmakerRelease,
  beatmakerRepository,
  beatmakerStudioDownloads,
  type BeatmakerPlatform,
} from "@/lib/beatmaker-cues";
import BeatmakerCuesPreview from "./BeatmakerCuesPreview";
import styles from "./BeatmakerCues.module.css";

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
    <section className={styles.section} id="beatmaker-cues" aria-labelledby="beatmaker-title" tabIndex={-1}>
      <header className={styles.header}>
        <p className="section-label">DOWNLOADS / STANDALONE &amp; PLUG-INS</p>
        <p className={styles.version}>{beatmakerBuild}</p>
      </header>

      <div className={styles.lead}>
        <div className={styles.copy}>
          <h2 id="beatmaker-title">BEATMAKER<br /><span>CUES.</span></h2>
          <p className={styles.description}>
            Run Beatmaker Cues as a standalone app or load it as a plug-in in your DAW.
            Phone and tablet builds are listed below.
          </p>
          <div className={styles.actions}>
            <a className="button button-acid" href="#beatmaker-downloads">App &amp; plug-in downloads <span aria-hidden="true">↓</span></a>
            <a className={styles.textLink} href="/Beatmaker_Cues.html" target="_blank" rel="noreferrer">Open web version <ExternalArrow /></a>
            <a className={styles.textLink} href={beatmakerChromeRepository} target="_blank" rel="noreferrer">Chrome extension <ExternalArrow /></a>
          </div>
        </div>
        <BeatmakerCuesPreview />
      </div>

      <section className={styles.downloads} id="beatmaker-downloads" aria-labelledby="beatmaker-downloads-title">
        <h3 className={styles.downloadHeading} id="beatmaker-downloads-title">Downloads</h3>
        <div className={styles.editions}>
          {beatmakerEditions.map((edition) => (
            <article className={styles.edition} id={`beatmaker-${edition.id}-downloads`} key={edition.id}>
              <h4 className={styles.editionHeading}>{edition.title}</h4>
              <div className={styles.platforms}>
                {edition.platforms.map((platform) => <PlatformDownloads key={platform.name} platform={platform} />)}
              </div>
            </article>
          ))}
        </div>
        <div className={styles.downloadFooter}>
          <a className={styles.studioLink} href={beatmakerStudioDownloads} target="_blank" rel="noreferrer">
            <strong>Full Desktop Studio <ExternalArrow /></strong>
            <small>Experimental desktop port of the Chrome extension</small>
          </a>
          <div className={styles.supportLinks}>
            <a className={styles.textLink} href={`${beatmakerRelease}#install`} target="_blank" rel="noreferrer">Install notes</a>
            <a className={styles.textLink} href={beatmakerAsset(`SHA256SUMS-${beatmakerBuild}.txt`)} target="_blank" rel="noreferrer">Checksums</a>
            <a className={styles.textLink} href={beatmakerRepository} target="_blank" rel="noreferrer">Source &amp; credits</a>
          </div>
        </div>
      </section>
    </section>
  );
}
