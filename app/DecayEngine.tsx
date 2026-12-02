import styles from "./DecayEngine.module.css";
import DecayEnginePreview from "./DecayEnginePreview";
import { translator } from "@/lib/site-copy";
import type { SiteLocale } from "@/lib/site-language";

const processors = [
  ["PRESSURE", "Control peaks and thicken the signal with compression."],
  ["DIRT", "Saturate the signal, reduce bit depth or add aliasing."],
  ["DECAY", "Wear down the tone with noise and erosion."],
  ["DRIFT", "Add wow, flutter and random modulation."],
  ["VOID", "Set the decay, tone and stereo width of the echoes."],
  ["GHOST", "Let echoes linger in a diffused feedback loop."],
];

export default function DecayEngine({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  return (
    <section className={styles.section} id="decay-engine" aria-labelledby="decay-title" tabIndex={-1}>
      <div className={styles.heading}>
        <p className="section-label">{t("PLUGIN / OWAE.GA / V1")}</p>
        <div>
          <h2 id="decay-title">DECAY<br />ENGINE.</h2>
          <p className={styles.tagline}>{t("A stereo effect that wears down a clean signal.")}</p>
        </div>
        <div className={styles.download}>
          <p>{t("macOS 11 or later")}<br />{t("Apple Silicon & Intel / Stereo audio")}</p>
          <span>AU · VST2 · VST3</span>
          <a href="https://drive.google.com/uc?export=download&id=1Gkpihp_Ts-OL8Fplzio_opn5_t0zv803" target="_blank" rel="noreferrer">
            <span>{t("Download DECAY ENGINE v1")}</span>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
              <path d="M8 2v8m-3-3 3 3 3-3M3 11v3h10v-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </a>
          <small>{t("macOS plug-in package / ZIP / Google Drive")}</small>
        </div>
      </div>

      <DecayEnginePreview locale={locale} />

      <p className={styles.description}>
        {t("Start with compression and saturation. Push the sound further with pitch drift and noise, or let it trail off in worn-down echoes.")}
      </p>

      <div className={styles.processors}>
        {processors.map(([name, description], index) => (
          <div className={styles.processor} key={name}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h3>{name}</h3>
            <p>{t(description)}</p>
          </div>
        ))}
      </div>

      <div className={styles.details}>
        <div>
          <h3>{t("MACROS & MIX")}</h3>
          <p>{t("Start with a preset, use the four macros for broad changes, or adjust each processor on its own. Use Mix to blend the effect with the dry signal.")}</p>
        </div>
        <div>
          <h3>{t("ZOOM & AUTOMATION")}</h3>
          <p>{t("Let the window fit automatically or zoom from 75% to 200%. You can automate the controls and save your settings in the DAW session.")}</p>
        </div>
        <div>
          <h3>{t("INSTALL")}</h3>
          <p>{t("Close your DAW, unzip the package and run Install.command. Reopen the DAW and rescan for plug-ins. See the README for details.")}</p>
        </div>
      </div>
      <p className={styles.closing}>{t("Leave some of the dry signal in. Let the rest fray.")}</p>
    </section>
  );
}
