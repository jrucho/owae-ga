import Image from "next/image";
import SiteIndex from "./SiteIndex";
import MasteringBlock from "./MasteringBlock";
import OwaeMaster from "./OwaeMaster";
import DecayEngine from "./DecayEngine";
import BeatmakerCues from "./BeatmakerCues";
import SalthickDirectorCredit from "./SalthickDirectorCredit";
import SalthickFilm from "./SalthickFilm";
import VisualReels from "./VisualReels";
import DualframeGallery from "./DualframeGallery";
import salthickStyles from "./SalthickFeature.module.css";
import { beatmakerChromeRepository } from "@/lib/beatmaker-cues";
import { getLatestBooks, getLatestReleases } from "@/lib/feeds";
import { salthick } from "@/lib/salthick";
import { translator } from "@/lib/site-copy";
import { beatmakerWebPath, localDate, type SiteLocale } from "@/lib/site-language";
import { numberedSections, type NumberedSectionId } from "@/lib/site-sections";

const links = {
  bandcamp: "https://owaega.bandcamp.com/album/sofi-nima",
  spotify: "https://open.spotify.com/album/0BtyJXp1wDrdD32R7zE1hz",
  spotifyArtist: "https://open.spotify.com/artist/3CHA9jnHDxkhqaOvWoRWoJ",
  vinyl: "https://elasticstage.com/owaega/releases/sofianima-album",
  book: "https://un-bound.ai.studio/public/nCzhZaiY9Vg73Y63wbrXI7ORiWy2?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAdGRleATcFwJwZG9mAmV4dG4DYWVtAjExAHNydGMGYXBwX2lkDzEyNDAyNDU3NDI4NzQxNAABp3Wxh8W_Nn9VpO0eZTrNcbQ-0Whw5329G4RlwoQ1o3VBtzAKhS3NOFID9xjG_aem_iK0sLI7LjH6lIlqW9yENng",
  instagram: "https://www.instagram.com/owae.ga",
};

const projects = [
  {
    index: "01",
    name: "YT Beatmaker Cues",
    kind: "Chrome extension",
    description:
      "Add cue pads, loops and live effects to the YouTube player in Chrome.",
    href: beatmakerChromeRepository,
    cta: "Chrome extension on GitHub",
  },
  {
    index: "02",
    name: "un-released",
    kind: "Music platform",
    description:
      "Put an independent release, its artwork and its visuals in one place.",
    href: "https://un-released.ch/",
    cta: "Visit un-released",
  },
  {
    index: "03",
    name: "un-bound",
    kind: "Book platform",
    description:
      "Read, collect and share independent books and private editions.",
    href: "https://un-bound.ai.studio/",
    cta: "Visit un-bound",
  },
  {
    index: "04",
    name: "Epoch Writer",
    anchor: "epoch-writer",
    kind: "Writing tool",
    description:
      "A quiet browser editor for long drafts.",
    href: "https://epochwriter.ch/",
    cta: "Open editor",
  },
  {
    index: "05",
    name: "TerraSynth",
    kind: "Generative synth",
    description:
      "A browser synth for tones that don’t sit still.",
    href: "https://terrasynth-533197959751.us-west1.run.app/",
    cta: "Open synth",
  },
  {
    index: "06",
    name: "TwinSampler",
    kind: "Dual sampler",
    description:
      "Chop and layer sounds across two samplers, then play them together.",
    href: "https://github.com/jrucho/schwung-twinsampler",
    cta: "Open on GitHub",
  },
  {
    index: "07",
    name: "un-framed",
    kind: "Image platform",
    description:
      "Put together an image gallery or work on a set of pictures with others.",
    href: "https://un-framed.ai.studio/",
    cta: "Open gallery",
  },
  {
    index: "08",
    name: "my-notes.ch",
    kind: "Notes & journal",
    description:
      "Short notes and longer journal entries in one place.",
    href: "https://my-notes.ch/",
    cta: "Open notes",
  },
  {
    index: "09",
    name: "Second Voice",
    kind: "Audio storytelling",
    description:
      "An interactive audio miniseries on the web where you’re the voice that helps.",
    href: "https://ais-pre-ll4f4fqnevrqhedkohb3km-18081576561.europe-west3.run.app/",
    cta: "Open series",
  },
];

const sofianimaTracks = [
  { title: "Outward", duration: "03:30", href: "https://owaega.bandcamp.com/track/outward" },
  { title: "Mark", duration: "02:19", href: "https://owaega.bandcamp.com/track/mark" },
  { title: "Weight", duration: "03:26", href: "https://owaega.bandcamp.com/track/weight" },
  { title: "Slip", duration: "02:32", href: "https://owaega.bandcamp.com/track/slip" },
  { title: "Edge", duration: "03:01", href: "https://owaega.bandcamp.com/track/edge" },
  { title: "Split", duration: "02:32", href: "https://owaega.bandcamp.com/track/split" },
  { title: "Release", duration: "03:49", href: "https://owaega.bandcamp.com/track/release" },
  { title: "Inward", duration: "02:37", href: "https://owaega.bandcamp.com/track/inward" },
  { title: "Sofiánima", duration: "03:16", href: "https://owaega.bandcamp.com/track/sofi-nima" },
];

const ExternalArrow = () => (
  <svg className="external-arrow" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M3 9 9 3M4 3h5v5" />
  </svg>
);

export default async function HomePage({ locale }: { locale: SiteLocale }) {
  const t = translator(locale);
  const sectionLabel = (id: NumberedSectionId) => {
    const { number, label } = numberedSections[id];
    return `${number} / ${t(label)}`;
  };
  const [beforeDome, afterDome] = t("From the forthcoming album {title}.").split("{title}");
  const [latestBooks, bandcampReleases] = await Promise.all([
    getLatestBooks(),
    getLatestReleases(),
  ]);
  const releases = [
    { ...salthick, href: salthick.bandcamp },
    ...bandcampReleases.filter((release) => release.title.trim().toUpperCase() !== salthick.title),
  ];

  return (
    <>
      <a className="skip-link" href="#main-content">{t("Skip to content")}</a>
      <SiteIndex locale={locale} />

      <main id="main-content" tabIndex={-1}>
      <section className="hero" id="top" aria-labelledby="hero-title" tabIndex={-1}>
        <div className="hero-image" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <a className="hero-brand" href="#top" aria-label={t("owae.ga home")}>
          <img src="/logo-owae.png" width="1000" height="1000" alt="owae.ga" />
        </a>
        <p className="eyebrow">{t("2026 / Sound & image")}</p>
        <div className="hero-copy">
          <h1 id="hero-title">
            {t("SOUND\nYOU CAN SEE.")}
            <span>{t("TOOLS\nTHAT RESONATE.")}</span>
          </h1>
          <p>
            {t("I’m Carlos Abeijón Martínez. I make electronic records and visuals for live sets, and build instruments you can play in your browser.")}
          </p>
          <div className="hero-actions">
            <a className="button button-acid" href="#salthick">
              {t("SALTHICK / Listen & watch ↓")}
            </a>
            <a className="button button-line" href="#projects">
              {t("Projects ↓")}
            </a>
          </div>
        </div>
        <div className="hero-footer">
          <span>{t("Records / films")}</span>
          <span>{t("Books / tools")}</span>
          <span>{t("Lausanne / Galicia")}</span>
        </div>
      </section>

      <section className={salthickStyles.section} id="salthick" aria-labelledby="salthick-title" tabIndex={-1}>
        <header className={salthickStyles.heading}>
          <p className="section-label">{sectionLabel("salthick")}</p>
          <p className={`section-label ${salthickStyles.status}`}>{t("Out now")}</p>
        </header>
        <div className={salthickStyles.layout}>
          <div className={salthickStyles.copy}>
            <p className="section-label">{t("OWAE.GA / Single + film")}</p>
            <h2 id="salthick-title">{salthick.title}</h2>
            <p className={salthickStyles.intro}>{t(salthick.description)}</p>
            <a className={`button button-acid ${salthickStyles.listen}`} href={salthick.spotify} target="_blank" rel="noreferrer">
              {t("Listen on Spotify")} <ExternalArrow />
            </a>
          </div>
          <figure className={salthickStyles.film} id="salthick-film">
            <SalthickFilm locale={locale} />
            <figcaption className={salthickStyles.filmCaption}>
              <SalthickDirectorCredit locale={locale} />
              <a href={salthick.film.href} target="_blank" rel="noreferrer">{t("Watch on YouTube")} <ExternalArrow /></a>
            </figcaption>
          </figure>
        </div>
        <div className={salthickStyles.liner}>
          <figure className={salthickStyles.single}>
            <Image src={salthick.cover} width={640} height={640} alt={t("SALTHICK cover: a window in the weathered siding of a house")} unoptimized />
            <figcaption>
              <p className="section-label">{t(salthick.kind)} / <time dateTime={salthick.releaseDate}>{localDate(locale, salthick.date)}</time></p>
              <p>{beforeDome}<cite>DOME</cite>{afterDome}</p>
            </figcaption>
          </figure>
          <figure className={salthickStyles.note}>
            <figcaption className="section-label">{t("Artist note / OWAE.GA")}</figcaption>
            <blockquote>
              <p>{t("“Some places never leave us.")}<br />{t("This one became music.”")}</p>
            </blockquote>
          </figure>
        </div>
      </section>

      <VisualReels locale={locale} />

      <DualframeGallery locale={locale} />

      <section className="current-release" id="music" aria-labelledby="current-title" tabIndex={-1}>
        <div className="section-label">{t("ALBUM / SOFIÁNIMA")}</div>
        <div className="album-cover-wrap">
          <picture>
            <source srcSet="/sofianima-cover.avif" type="image/avif" />
            <source srcSet="/sofianima-cover.webp" type="image/webp" />
            <img src="/sofianima-cover.png" width="1200" height="1200" loading="lazy" alt={t("SOFIÁNIMA album cover")} />
          </picture>
          <span>{t("Album")} / 15.05.2026</span>
        </div>
        <div className="album-copy">
          <p className="kicker">{t("Record / booklet")}</p>
          <h2 id="current-title">SOFIÁNIMA</h2>
          <p className="album-intro">
            {t("Heavy drums and Atlantic ambience, with bits of melody coming through the distortion.")}
          </p>
          <p>
            {t("Sofía and Ánima answer each other across nine tracks. It’s a record about memory, distance and the signals we only think we’re picking up.")}
          </p>
          <div className="album-links">
            <a href={links.bandcamp} target="_blank" rel="noreferrer">Bandcamp <ExternalArrow /></a>
            <a href={links.spotify} target="_blank" rel="noreferrer">Spotify <ExternalArrow /></a>
            <a href={links.vinyl} target="_blank" rel="noreferrer">{t("Vinyl / CD")} <ExternalArrow /></a>
            <a href={links.book} target="_blank" rel="noreferrer">{t("Book")} <ExternalArrow /></a>
          </div>
        </div>
      </section>

      <section className="sofianima-sequence" id="tracklist" aria-labelledby="sequence-title" tabIndex={-1}>
        <div className="sequence-heading">
          <p className="section-label">{sectionLabel("tracklist")}</p>
          <h2 id="sequence-title">{t("OUTWARD")}<br />{t("TO INWARD.")}</h2>
          <p>{t("Nine tracks. The 12-inch vinyl edition includes a booklet.")}</p>
        </div>
        <ol className="tracklist">
          {sofianimaTracks.map((track, index) => (
            <li key={track.title}>
              <a className="track-link" href={track.href} target="_blank" rel="noreferrer" aria-label={t("Listen to {track}, {duration}, on Bandcamp", { track: track.title, duration: track.duration })}>
                <span className="track-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="track-name">
                  <strong>{track.title}</strong>
                  <span className="track-duration">{track.duration}</span>
                </span>
                <span className="track-listen">{t("Listen")} <ExternalArrow /></span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="book-strip" id="books" aria-labelledby="books-title" tabIndex={-1}>
        <div className="book-strip-heading">
          <p className="section-label">{t("BOOKS / UN-BOUND ARCHIVE")}</p>
          <h2 id="books-title">{t("LATEST BOOKS.")}</h2>
          <a href={links.book} target="_blank" rel="noreferrer">
            {t("Full archive on un-bound")} <ExternalArrow />
          </a>
        </div>
        <div className="book-rail">
          {latestBooks.map((book) => (
            <a className="book-card" href={book.href} target="_blank" rel="noreferrer" key={`${book.title}-${book.language}`}>
              <div className="book-cover">
                <img src={book.cover} width="700" height="1000" alt="" loading="lazy" />
                <span>{book.language}</span>
              </div>
              <div className="book-card-copy">
                <h3 className="visually-hidden">{book.title}</h3>
                <p>{localDate(locale, book.date, false)}</p>
                <span>{t("Read book")} <ExternalArrow /></span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="live-tools" id="play" aria-labelledby="live-tools-title" tabIndex={-1}>
        <div className="tools-heading">
          <p className="section-label">{sectionLabel("play")}</p>
          <h2 id="live-tools-title">{t("PLAY THE")}<br />{t("BROWSER.")}</h2>
        </div>
        <a className="live-tool beatmaker" href={beatmakerWebPath(locale)} target="_blank" rel="noreferrer">
          <div className="tool-visual cue-visual" aria-hidden="true">
            <span>01</span><span>02</span><span>03</span><span>04</span>
            <span>K</span><span>S</span><span>H</span><span>LOOP</span>
          </div>
          <div>
            <p className="live-tool-kicker">{t("Nothing to install")}</p>
            <h3>Beatmaker Cues Web</h3>
            <p className="live-tool-description">{t("Jump between cue points in a YouTube video and play drums over it.")}</p>
            <span>{t("Play in the browser")} <ExternalArrow /></span>
          </div>
        </a>
        <a className="live-tool swiss-vj" id="swiss-vj" href="/Swiss-VJ.html" target="_blank" rel="noreferrer">
          <div className="tool-visual vj-visual" aria-hidden="true">
            <i /><i /><i />
          </div>
          <div>
            <p className="live-tool-kicker">{t("30 audio-reactive presets")}</p>
            <h3>Swiss VJ</h3>
            <p className="live-tool-description">{t("Swiss graphic design in motion, with the hard edges left in.")}</p>
            <span>{t("Open Swiss VJ")} <ExternalArrow /></span>
          </div>
        </a>
      </section>

      <BeatmakerCues locale={locale} />

      <MasteringBlock locale={locale} />

      <OwaeMaster locale={locale} />

      <section className="about" id="about" aria-labelledby="about-title" tabIndex={-1}>
        <p className="section-label">{sectionLabel("about")}</p>
        <h2 id="about-title">{t("LAUSANNE.")}<br />{t("GALICIA.")}</h2>
        <div className="about-copy">
          <p>
            {t("I live in Lausanne, with roots in Galicia. I release records as owae.ga.")}
          </p>
          <p>
            {t("I work with sound, moving images and books. SOFIÁNIMA is both an album and a book. I also build instruments for live sets and software for mastering, writing and publishing.")}
          </p>
          <nav className="practice-tags" aria-label={t("Areas of practice")}>
            <a href="#releases">{t("Music releases")} <span aria-hidden="true">→</span></a>
            <a href="#visual-reels">{t("Visuals")} <span aria-hidden="true">→</span></a>
            <a href="#epoch-writer">{t("Writing tools")} <span aria-hidden="true">→</span></a>
            <a href="#play">{t("Browser instruments")} <span aria-hidden="true">→</span></a>
          </nav>
        </div>
      </section>

      <section className="projects" id="projects" aria-labelledby="projects-title" tabIndex={-1}>
        <div className="projects-heading">
          <p className="section-label">{sectionLabel("projects")}</p>
          <h2 id="projects-title">{t("TOOLS FOR")}<br />{t("MAKING.")}</h2>
          <p>{t("Instruments, publishing sites and writing tools I’ve built.")}</p>
        </div>
        <div className="project-grid">
          {projects.map((project) => (
            <a className="project-card" id={project.anchor} href={project.href} target="_blank" rel="noreferrer" key={project.name}>
              <div className="project-meta">
                <span>{project.index}</span>
                <span>{t(project.kind)}</span>
              </div>
              <h3>{project.name}</h3>
              <p>{t(project.description)}</p>
              <span className="project-cta">{t(project.cta)} <ExternalArrow /></span>
            </a>
          ))}
        </div>
      </section>

      <DecayEngine locale={locale} />

      <section className="releases" id="releases" aria-labelledby="releases-title" tabIndex={-1}>
        <div className="releases-heading">
          <p className="section-label">{sectionLabel("releases")}</p>
          <h2 id="releases-title">{t("THE")}<br />{t("CATALOGUE.")}</h2>
          <p>{t("Albums, singles and beat tapes. Pick a cover to listen on Bandcamp.")}</p>
        </div>
        <div className="release-grid">
          {releases.map((release, index) => (
            <a className={`release-card release-${index + 1}`} href={release.href} target="_blank" rel="noreferrer" key={release.title}>
              <div className="release-image">
                <img src={release.cover} width="700" height="700" alt="" loading="lazy" />
                <span>Bandcamp <ExternalArrow /></span>
              </div>
              <div className="release-info">
                <h3>{release.title}</h3>
                <p>{localDate(locale, release.date)} / {t(release.kind)}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="closing-statement" aria-label={t("Creative statement")}>
        <p>{t("MUSIC.")}</p>
        <p>{t("IMAGE.")}</p>
        <p>{t("TOOLS.")}</p>
      </section>
      </main>

      <footer id="contact" tabIndex={-1}>
        <div className="footer-top">
          <img src="/logo-owae.png" width="1000" height="1000" loading="lazy" alt="owae.ga" />
          <p>Carlos Abeijón Martínez<br />{t("Lausanne / Galicia")}</p>
        </div>
        <div className="footer-links">
          <a href={links.bandcamp} target="_blank" rel="noreferrer">Bandcamp <ExternalArrow /></a>
          <a href={links.spotifyArtist} target="_blank" rel="noreferrer">Spotify <ExternalArrow /></a>
          <a href={links.vinyl} target="_blank" rel="noreferrer">{t("Vinyl / CD")} <ExternalArrow /></a>
          <a href={links.instagram} target="_blank" rel="noreferrer">Instagram <ExternalArrow /></a>
          <a href="mailto:tympaproject@gmail.com">{t("Get in touch")} <ExternalArrow /></a>
        </div>
        <div className="footer-bottom">
          <span>{t("© 2026 owae.ga — All rights reserved")}</span>
          <a href="#top">{t("Back to top")} ↑</a>
        </div>
      </footer>
    </>
  );
}
