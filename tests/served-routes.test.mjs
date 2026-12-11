import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import test from "node:test";

const port = 4178;
const baseUrl = `http://127.0.0.1:${port}`;
const routes = [
  "/",
  "/Beatmaker_Cues.html",
  "/Console%20Booth.html",
  "/EchoFrame.html",
  "/FocusDraft.html",
  "/LoopForge8.html",
  "/OwaeConsole.html",
  "/PadStory.html",
  "/StagePlot.html",
  "/Swiss-VJ.html",
  "/SwissArtSampler.html",
  "/TimeCapsule.html",
  "/owae_ga_anime.html",
  "/setlist_architect_single_file_app_v_1.html",
];

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Production server did not start");
}

const indexCopy = {
  en: { headings: ["Music", "Images and books", "Tools", "Info"], imageLinks: ["Audiovisual Reels", "DUALFRAME", "Recent books"] },
  fr: { headings: ["Musique", "Images et livres", "Outils", "Infos"], imageLinks: ["Vidéos courtes", "DUALFRAME", "Livres récents"] },
  gl: { headings: ["Música", "Imaxes e libros", "Ferramentas", "Información"], imageLinks: ["Vídeos curtos", "DUALFRAME", "Libros recentes"] },
  es: { headings: ["Música", "Imágenes y libros", "Herramientas", "Información"], imageLinks: ["Vídeos cortos", "DUALFRAME", "Libros recientes"] },
};

function assertThematicIndex(html, locale, aboutLabel) {
  const index = html.match(/<dialog\b[^>]* id="site-index"[^>]*>[\s\S]*?<\/dialog>/)?.[0];
  assert.ok(index, "The corner control should open a single site index");
  const nav = index.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(nav, "The index should have a section navigation list");
  const headings = [...nav.matchAll(/<h3\b[^>]*>([^<]+)<\/h3>/g)].map(([, title]) => title);
  assert.deepEqual(headings, indexCopy[locale].headings);
  const lists = [...nav.matchAll(/<ul\b[^>]* aria-labelledby="([^"]+)"[^>]*>([\s\S]*?)<\/ul>/g)];
  const groups = lists.map(([, , list]) => [...list.matchAll(/href="#([^"]+)"/g)].map(([, id]) => id));
  assert.deepEqual(groups, [
    ["salthick", "music", "releases"],
    ["visual-reels", "dualframe", "books"],
    ["play", "swiss-vj", "beatmaker-cues", "master", "owae-master", "decay-engine", "projects"],
    ["about", "contact"],
  ]);
  const [, imageGroupId, imageList] = lists[1];
  assert.equal(imageGroupId, "index-group-visual-reels");
  const imageLinks = [...imageList.matchAll(/<a\b[^>]*>([^<]+)<\/a>/g)].map(([, label]) => label);
  assert.deepEqual(imageLinks, indexCopy[locale].imageLinks);
  assert.doesNotMatch(index, />\s*\d{2}\s*\//, "The thematic index should not carry section numbers");
  assert.equal(nav.match(/href="#about"[^>]*>([^<]+)<\/a>/)?.[1], aboutLabel);

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
  assert.match(index, /href="#top"/);
  for (const id of ["top", ...groups.flat(), "tracklist"]) {
    assert.equal(ids.filter((found) => found === id).length, 1, `#${id} should remain a unique jump target`);
  }
  const numbers = [...html.matchAll(/<p class="section-label">(\d{2}) \//g)].map(([, number]) => number);
  assert.deepEqual(numbers, ["01", "02", "03", "04", "05", "06"]);
  assert.match(html, /<section\b[^>]* id="about"[^>]*><p class="section-label">04 \//);
  return index;
}

test("serves the homepage and every preserved legacy route", async () => {
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)],
    { stdio: "ignore" },
  );

  try {
    await waitForServer();
    const homepage = (await (await fetch(baseUrl)).text()).replaceAll("<!-- -->", "");
    assert.match(homepage, /<h1 id="hero-title">SOUND\nYOU CAN SEE\.<span>TOOLS\nTHAT RESONATE\.<\/span><\/h1>/);
    assert.match(homepage, /<link rel="canonical" href="https:\/\/owae\.ga\/?"/);
    assert.match(homepage, /property="og:image" content="https:\/\/owae\.ga\/owae-ga-social\.jpg"/);
    assert.match(homepage, /name="twitter:card" content="summary_large_image"/);
    assert.match(homepage, /application\/ld\+json/);
    assert.doesNotMatch(homepage, /codex-preview/);
    assert.match(homepage, /O ano dos cuartos prestados/);
    assert.match(homepage, /L’Année des chambres empruntées/);
    assert.match(homepage, /The Year of Borrowed Rooms/);
    assert.match(homepage, /TRES DÍAS SEN FOTOGRAFÍA/);
    assert.match(homepage, /SOFIÁNIMA album cover/);
    assert.match(homepage, /MASTER IN/);
    assert.match(homepage, /THE BROWSER\./);
    const bookOrder = [
      "O ano dos cuartos prestados",
      "L’Année des chambres empruntées",
      "The Year of Borrowed Rooms",
      "TRES DÍAS SEN FOTOGRAFÍA",
      "Trois jours sans photographie",
      "Three Days Without a Photograph",
      "SOFIÁNIMA (GL)",
      "SOFIÁNIMA (EN)",
      "SOFIÁNIMA (FR)",
    ];
    const bookPositions = bookOrder.map((title) => homepage.indexOf(title));
    assert.ok(bookPositions.every((position) => position >= 0));
    assert.deepEqual(bookPositions, [...bookPositions].sort((a, b) => a - b));
    assert.match(homepage, /O ano dos cuartos prestados<\/h3><p>Sep 2026<\/p>/);
    assert.match(homepage, /L’Année des chambres empruntées<\/h3><p>Sep 2026<\/p>/);
    assert.match(homepage, /The Year of Borrowed Rooms<\/h3><p>Sep 2026<\/p>/);
    assert.match(homepage, /TRES DÍAS SEN FOTOGRAFÍA<\/h3><p>Aug 2026<\/p>/);
    assert.match(homepage, /Trois jours sans photographie<\/h3><p>Aug 2026<\/p>/);
    assert.match(homepage, /Three Days Without a Photograph<\/h3><p>Aug 2026<\/p>/);
    assert.match(homepage, /SOFIÁNIMA \(GL\)<\/h3><p>Jul 2026<\/p>/);
    assert.match(homepage, /SOFIÁNIMA \(EN\)<\/h3><p>Jul 2026<\/p>/);
    assert.match(homepage, /SOFIÁNIMA \(FR\)<\/h3><p>Jul 2026<\/p>/);
    assert.match(homepage, /<h3>SOFIÁNIMA<\/h3>/);
    assert.match(homepage, /<h3>SOFIÁNIMA<\/h3><p>15 May 2026(?:<!-- -->)? \/ (?:<!-- -->)?Album<\/p>/);

    assert.match(homepage, /<button\b[^>]* aria-label="Open site index"[^>]* aria-expanded="false"[^>]* aria-controls="site-index"/);
    assert.doesNotMatch(homepage, /class="site-header"/);
    const index = assertThematicIndex(homepage, "en", "About");
    assert.doesNotMatch(index, /<dialog\b[^>]*\sopen(?:[=\s>])/);
    assert.match(index, /aria-label="Close site index"/);
    assert.match(index, /href="#releases">Recent releases/);
    assert.match(index, /href="#beatmaker-cues">Beatmaker Cues downloads/);

    const practiceNav = homepage.match(/<nav\b[^>]* aria-label="Areas of practice"[\s\S]*?<\/nav>/)?.[0];
    assert.ok(practiceNav);
    const practiceTargets = [...practiceNav.matchAll(/href="#([^"]+)"/g)].map(([, id]) => id);
    assert.deepEqual(practiceTargets, ["releases", "visual-reels", "epoch-writer", "play"]);
    assert.match(practiceNav, /href="#visual-reels">Visuals /);
    assert.ok(practiceTargets.every((id) => homepage.includes(`id="${id}"`)));

    const beatmakerStart = homepage.indexOf('id="beatmaker-cues"');
    const masteringStart = homepage.indexOf('id="master"');
    const playStart = homepage.indexOf('id="play"');
    assert.ok(playStart > -1 && playStart < beatmakerStart);
    assert.ok(beatmakerStart < masteringStart);
    const browserTools = homepage.slice(playStart, beatmakerStart);
    assert.match(browserTools, /href="\/Beatmaker_Cues\.html"[\s\S]*?Nothing to install<\/p><h3>Beatmaker Cues Web<\/h3>/);
    assert.match(browserTools, /Beatmaker Cues Web<\/h3><p class="live-tool-description">Jump between cue points/);
    assert.match(browserTools, /Swiss VJ<\/h3><p class="live-tool-description">Swiss graphic design in motion/);
    const beatmaker = homepage.slice(beatmakerStart, masteringStart);
    assert.match(beatmaker, /href="#beatmaker-downloads"/);
    assert.match(beatmaker, /href="\/Beatmaker_Cues\.html"[^>]*>Open web version/);
    assert.match(beatmaker, /href="https:\/\/github\.com\/jrucho\/YTbeatmakercues-v2"[^>]*>Chrome extension/);
    const editionOrder = [...beatmaker.matchAll(/<article\b[^>]* id="beatmaker-(mobile|native|studio)-downloads"/g)].map(([, id]) => id);
    assert.deepEqual(editionOrder, ["native", "mobile"]);
    const studioLinks = beatmaker.match(/<a\b[^>]* href="https:\/\/github\.com\/jrucho\/YT-Beatmaker-Cues-Desktop\/blob\/v1\.0\.9\/docs\/release-1\.0\.9-notes\.md#full-desktop-studio"[^>]*>[\s\S]*?<\/a>/g);
    assert.equal(studioLinks?.length, 1);
    assert.match(studioLinks[0], /<strong>Full Desktop Studio /);
    assert.match(studioLinks[0], /Experimental desktop port of the Chrome extension/);
    assert.ok(beatmaker.indexOf(studioLinks[0]) > beatmaker.indexOf('id="beatmaker-mobile-downloads"'));
    assert.doesNotMatch(beatmaker, /desktop\.webp/);
    const cuePreview = beatmaker.match(/<button\b[^>]* aria-label="Enlarge Beatmaker Cues: Cues \/ Landscape"[\s\S]*?<\/button>/)?.[0];
    assert.ok(cuePreview);
    assert.match(cuePreview, /<img\b[^>]*src="\/beatmaker-cues\/landscape\.webp"/);
    const caption = beatmaker.match(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/)?.[0];
    assert.ok(caption);
    assert.match(caption, /Cues · 1\/4/);
    assert.equal([...caption.matchAll(/<button\b/g)].length, 2);
    assert.match(caption, /aria-label="Next screenshot"/);
    assert.match(caption, /Portrait(?:<!-- -->)? view/);
    assert.doesNotMatch(beatmaker, /Beatmaker Cues (?:screenshot view|mobile screens)/);
    assert.match(beatmaker, /Standalone &amp; plug-ins/);
    assert.match(beatmaker, /Sign with your own Apple team/);
    assert.match(beatmaker, /<p class="[^"]*version[^"]*">1\.0\.9<\/p>/);
    assert.match(beatmaker, /href="https:\/\/github\.com\/jrucho\/YT-Beatmaker-Cues-Desktop\/releases\/tag\/v1\.0\.9"[^>]*>Release notes<\/a>/);
    assert.doesNotMatch(beatmaker, /1\.0\.8/);
    const packageLinks = [...beatmaker.matchAll(/href="https:\/\/github\.com\/jrucho\/YT-Beatmaker-Cues-Desktop\/releases\/download\/v1\.0\.9\/([^"]+)"/g)]
      .map(([, file]) => file);
    assert.deepEqual(packageLinks, [
      "Beatmaker-Cues-Plugin-Standalone-1.0.9-macOS-universal.zip",
      "Beatmaker-Cues-Plug-ins-1.0.9-macOS-universal.zip",
      "Beatmaker-Cues-Plugin-Standalone-1.0.9-Windows-x64.zip",
      "Beatmaker-Cues-Plug-ins-1.0.9-Windows-x64.zip",
      "Beatmaker-Cues-Plug-ins-1.0.9-Linux-x64.deb",
      "Beatmaker-Cues-Plugin-Standalone-1.0.9-Linux-x64.zip",
      "Beatmaker-Cues-Plug-ins-1.0.9-Linux-x64.zip",
      "Beatmaker-Cues-1.0.9-Android-arm64.apk",
      "Beatmaker-Cues-Plugin-Xcode-1.0.9.zip",
      "Beatmaker-Cues-1.0.9-iOS-unsigned.ipa",
      "SHA256SUMS-1.0.9.txt",
    ]);

    const owaeMasterStart = homepage.indexOf('id="owae-master"');
    const aboutStart = homepage.indexOf('id="about"');
    const about = homepage.match(/<section\b[^>]* id="about"[\s\S]*?<\/section>/)?.[0];
    assert.ok(about, "An About section should be rendered");
    assert.match(homepage, /class="hero-copy"[\s\S]*?I’m Carlos Abeijón Martínez\./);
    assert.match(about, /I live in Lausanne, with roots in Galicia\./);
    assert.doesNotMatch(about, /Carlos Abeijón Martínez/);
    assert.match(about, /sound, moving images and books/);
    assert.match(about, /SOFIÁNIMA is both an album and a book/);
    assert.match(about, /software for mastering, writing and publishing/);
    assert.doesNotMatch(about, /Swiss VJ/);
    assert.ok(masteringStart < owaeMasterStart && owaeMasterStart < aboutStart);
    const owaeMaster = homepage.slice(owaeMasterStart, aboutStart);
    assert.match(owaeMaster, /MASTERING \/ STANDALONE APP/);
    assert.doesNotMatch(owaeMaster, /VST3/i);
    assert.match(owaeMaster, /v(?:<!-- -->)?1\.4\.0(?:<!-- -->)? \/ Public beta/);
    assert.match(owaeMaster, /OWAE-Master\.zip" aria-describedby="owae-master-macos-requirements"/);
    assert.match(owaeMaster, /id="owae-master-macos-requirements">Apple Silicon · macOS 14 or later/);
    assert.match(owaeMaster, /OWAE-Master-Windows-x64\.zip" aria-describedby="owae-master-windows-requirements"/);
    assert.match(owaeMaster, /id="owae-master-windows-requirements">Windows 10 \(22H2\) or 11 · x64/);
    assert.match(owaeMaster, /macOS: ad hoc signed, not notarized\. Windows: unsigned\./);
    const masterDownloads = [...owaeMaster.matchAll(/href="https:\/\/github\.com\/jrucho\/owae-master-downloads\/releases\/download\/v1\.4\.0\/([^"]+)"/g)]
      .map(([, file]) => file);
    assert.deepEqual(masterDownloads, ["OWAE-Master.zip", "OWAE-Master-Windows-x64.zip", "SHA256SUMS.txt"]);
    assert.match(owaeMaster, /href="https:\/\/github\.com\/jrucho\/owae-master-downloads\/releases\/tag\/v1\.4\.0"/);
    assert.match(owaeMaster, /href="\/owae-master-v1\.4\.0\.webp"/);
    assert.match(owaeMaster, /<img\b[^>]*width="1650"[^>]*height="1080"[^>]*src="\/owae-master-v1\.4\.0\.webp"/);

    const salthick = homepage.match(/<section\b[^>]* id="salthick"[\s\S]*?<\/section>/)?.[0];
    assert.ok(salthick, "SALTHICK feature should be rendered");
    assert.ok(homepage.indexOf(salthick) < homepage.indexOf('id="music"'));
    assert.match(salthick, /<h2 id="salthick-title">SALTHICK<\/h2>/);
    assert.match(salthick, /Out now/);
    assert.match(salthick, /Some places never leave us/);
    assert.doesNotMatch(salthick, /midnight/i);
    assert.match(salthick, /<time dateTime="2026-11-27">27 Nov 2026<\/time>/i);
    assert.ok(salthick.includes('href="https://open.spotify.com/album/45YYfYYAmwaOqoaLSt8FE1"'));
    assert.ok(salthick.includes('href="https://youtu.be/4fvTcTHSOD8"'));
    assert.match(salthick, /Play official film/);
    assert.doesNotMatch(salthick, /<iframe\b/);
    const directorCredit = salthick.match(/<details\b[^>]*>[\s\S]*?<\/details>/)?.[0];
    assert.ok(directorCredit, "Director's links should be in a disclosure");
    assert.match(directorCredit, /<summary>Valentín Barreto/);
    assert.ok(directorCredit.includes('href="https://www.instagram.com/carlosvalentinbarreto/"'));
    assert.ok(directorCredit.includes('href="https://www.youtube.com/@valentinbarreto."'));

    const reels = homepage.match(/<section\b[^>]* id="visual-reels"[\s\S]*?<\/section>/)?.[0];
    assert.ok(reels, "Audiovisual reels should be rendered");
    const salthickEnd = homepage.indexOf(salthick) + salthick.length;
    assert.ok(salthickEnd <= homepage.indexOf(reels) && homepage.indexOf(reels) < homepage.indexOf('id="music"'));
    assert.doesNotMatch(homepage.slice(salthickEnd, homepage.indexOf(reels)), /<section\b/);
    assert.match(reels, /aria-label="Scroll audiovisual reels horizontally" tabindex="0"/i);
    assert.doesNotMatch(reels, /<(?:iframe|video)\b/);
    assert.doesNotMatch(reels, /<time\b/);
    assert.match(reels, /<dialog\b[^>]*aria-label="Full-screen reel viewer"/);
    assert.match(reels, /aria-label="Previous reel"/);
    assert.match(reels, /aria-label="Next reel"/);
    assert.match(reels, /aria-label="Exit full screen"/);
    const reelCodes = [
      "DR9dEMBDD29", "DSa-sx4jAmn", "DVy428MjJDQ", "DRNdvCUjBVE", "DRKiCLujBMI",
      "DQ1qFZqjFY0", "DQsh6gpCLDV", "DQhdzzDjDx4", "DQSJK7xDPO6",
    ];
    const reelLinks = [...reels.matchAll(/<a\b[^>]*href="https:\/\/www\.instagram\.com\/owae\.ga\/reel\/([^"/]+)\/"[^>]*>/g)];
    assert.deepEqual(reelLinks.map(([, code]) => code), reelCodes);
    assert.ok(reelLinks.every(([link]) => /target="_blank"/.test(link) && /rel="noreferrer"/.test(link)));
    assert.equal([...reels.matchAll(/<span>Watch reel<\/span>/g)].length, reelCodes.length);
    assert.doesNotMatch(reels, />Reel \d+</);
    const inlineReels = [...reels.matchAll(/<button\b[^>]* aria-label="Play Reel (\d+) here"/g)].map(([, number]) => Number(number));
    assert.deepEqual(inlineReels, reelCodes.map((_, index) => index + 1));
    const reelCovers = reelCodes.map((code) => `/visual-reels/${code}.webp`);
    const renderedCovers = [...reels.matchAll(/<img\b[^>]*loading="lazy"[^>]*src="([^"]+)"/g)].map(([, src]) => src);
    assert.deepEqual(renderedCovers, reelCovers);

    const study = homepage.match(/<section\b[^>]* id="dualframe"[\s\S]*?<\/section>/)?.[0];
    assert.ok(study, "The DUALFRAME study should be rendered");
    assert.ok(homepage.indexOf(reels) < homepage.indexOf(study) && homepage.indexOf(study) < homepage.indexOf('id="music"'));
    assert.match(study, /<h2 class="section-label" id="dualframe-title">Photographic Studies \/ 001<\/h2>/);
    assert.match(study, /href="https:\/\/www\.instagram\.com\/p\/Dgzo5heiPVL\/"/);
    assert.doesNotMatch(study, /<(?:video|iframe)\b/, "The gallery should render posters before it is in view");
    const studyCovers = [...study.matchAll(/<img\b[^>]*loading="lazy"[^>]*src="([^"]+)"/g)].map(([, src]) => src);
    assert.deepEqual(studyCovers, Array.from({ length: 9 }, (_, index) => `/dualframe/study-001/0${index + 1}.webp`));

    const catalogue = homepage.match(/<section\b[^>]* id="releases"[\s\S]*?<\/section>/)?.[0];
    assert.ok(catalogue);
    assert.equal([...catalogue.matchAll(/<h3>SALTHICK<\/h3>/g)].length, 1);
    assert.ok(catalogue.indexOf("<h3>SALTHICK</h3>") < catalogue.indexOf("<h3>SOFIÁNIMA</h3>"));
    const catalogueLinks = [...catalogue.matchAll(/<a\b[^>]* href="([^"]+)"/g)].map(([, href]) => href);
    assert.equal(catalogueLinks[0], "https://owaega.bandcamp.com/track/salthick");
    assert.ok(catalogueLinks.every((href) => new URL(href).origin === "https://owaega.bandcamp.com"));

    const images = [
      "/salthick-cover.webp", "/salthick-film.webp",
      "/beatmaker-cues/portrait.webp", "/beatmaker-cues/landscape.webp",
      "/beatmaker-cues/portrait-home.webp", "/beatmaker-cues/portrait-search.webp", "/beatmaker-cues/portrait-library.webp",
      "/beatmaker-cues/landscape-home.webp", "/beatmaker-cues/landscape-search.webp", "/beatmaker-cues/landscape-library.webp",
      "/owae-master-v1.4.0.webp",
      ...reelCovers, ...studyCovers,
    ];
    for (const asset of images) {
      if (asset.startsWith("/salthick-")) assert.ok(salthick.includes(`src="${asset}"`));
      const response = await fetch(`${baseUrl}${asset}`);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("content-type"), "image/webp");
      await response.body?.cancel();
    }

    const videos = [
      ...reelCovers.map((cover) => cover.replace(/\.webp$/, ".mp4")),
      ...["02", "03", "04", "05", "07", "09"].map((number) => `/dualframe/study-001/${number}.mp4`),
    ];
    for (const video of videos) {
      const response = await fetch(`${baseUrl}${video}`, {
        headers: { Range: "bytes=0-63" },
      });
      assert.equal(response.status, 206);
      assert.equal(response.headers.get("content-type"), "video/mp4");
      assert.match(response.headers.get("content-range") ?? "", /^bytes 0-63\/\d+$/);
      assert.equal(Buffer.from(await response.arrayBuffer()).toString("ascii", 4, 8), "ftyp");
    }

    const robots = await (await fetch(`${baseUrl}/robots.txt`)).text();
    assert.match(robots, /Allow: \/Beatmaker_Cues\.html/);
    assert.match(robots, /Allow: \/Swiss-VJ\.html/);
    assert.match(robots, /Disallow: \/owae_ga_anime\.html/);
    assert.match(robots, /Sitemap: https:\/\/owae\.ga\/sitemap\.xml/);

    const sitemap = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
    assert.match(sitemap, /https:\/\/owae\.ga\//);
    assert.match(sitemap, /https:\/\/owae\.ga\/Beatmaker_Cues\.html/);
    assert.match(sitemap, /https:\/\/owae\.ga\/Swiss-VJ\.html/);
    assert.doesNotMatch(sitemap, /owae_ga_anime|Console%20Booth/);

    for (const [locale, [firstLine, secondLine], introduction, aboutLine, aboutLabel] of [
      ["fr", ["DU SON\nQUI SE VOIT.", "DES OUTILS\nQUI RÉSONNENT."], "Je suis Carlos Abeijón Martínez.", "Je vis à Lausanne et mes racines sont en Galice. Je signe mes disques sous le nom d’owae.ga.", "À propos"],
      ["gl", ["SON\nQUE SE VE.", "FERRAMENTAS\nQUE RESOAN."], "Son Carlos Abeijón Martínez.", "Vivo en Lausana e teño raíces en Galicia.", "Sobre min"],
      ["es", ["SONIDO\nQUE SE VE.", "HERRAMIENTAS\nQUE RESUENAN."], "Soy Carlos Abeijón Martínez.", "Vivo en Lausana y tengo raíces en Galicia.", "Sobre mí"],
    ]) {
      const response = await fetch(`${baseUrl}/${locale}`, { headers: { "Accept-Language": "en-US" } });
      assert.equal(response.status, 200);
      const html = await response.text();
      assert.ok(html.includes(`<html lang="${locale}"`));
      assert.ok(html.includes(`<h1 id="hero-title">${firstLine}<span>${secondLine}</span></h1>`));
      assert.ok(html.includes(`<link rel="canonical" href="https://owae.ga/${locale}"`));
      assert.match(html, /hrefLang="en"|hreflang="en"/);
      assert.match(html, /id="visual-reels"/);
      assert.match(html, /<time dateTime="2026-11-27">27\b/i);
      assert.ok(html.includes(`href="/Beatmaker_Cues.html?lang=${locale}"`));
      assert.match(html, /href="https:\/\/github\.com\/jrucho\/YT-Beatmaker-Cues-Desktop\/releases\/tag\/v1\.0\.9"/);
      assert.ok(sitemap.includes(`https://owae.ga/${locale}`));
      assertThematicIndex(html, locale, aboutLabel);
      const localizedAbout = html.match(/<section\b[^>]* id="about"[\s\S]*?<\/section>/)?.[0];
      const hero = html.match(/<section\b[^>]* id="top"[\s\S]*?<\/section>/)?.[0];
      assert.ok(hero?.includes(introduction));
      assert.ok(localizedAbout?.includes(aboutLine));
      assert.ok(localizedAbout?.includes("SOFIÁNIMA"));
      assert.doesNotMatch(localizedAbout, /Carlos Abeijón Martínez/);
      assert.doesNotMatch(localizedAbout, /Swiss VJ/);
      const toolDescriptions = [...html.matchAll(/<p class="live-tool-description">([^<]+)<\/p>/g)].map(([, text]) => text);
      assert.equal(toolDescriptions.length, 2);
      assert.match(toolDescriptions[0], /YouTube/);
      assert.doesNotMatch(html, /puntos de corte/i);
    }

    for (const [preference, path] of [
      ["es-ES,es;q=0.9", "/es"],
      ["fr-CH,fr;q=0.9", "/fr"],
      ["de-DE,gl-ES;q=0.9,fr-CH;q=0.8", "/gl"],
    ]) {
      const detected = await fetch(baseUrl, { redirect: "manual", headers: { "Accept-Language": preference } });
      assert.equal(detected.status, 307);
      assert.equal(new URL(detected.headers.get("location"), baseUrl).pathname, path);
      assert.match(detected.headers.get("cache-control") ?? "", /no-store/);
    }
    const savedLocale = await fetch(baseUrl, { redirect: "manual", headers: { "Accept-Language": "fr-CH", Cookie: "owae-language=es" } });
    assert.equal(savedLocale.status, 307);
    assert.equal(new URL(savedLocale.headers.get("location"), baseUrl).pathname, "/es");
    const manual = await fetch(baseUrl, { redirect: "manual", headers: { "Accept-Language": "fr-CH", Cookie: "owae-language=en" } });
    assert.equal(manual.status, 200);
    assert.match(await manual.text(), /<html lang="en"/);
    const unsupported = await fetch(baseUrl, { redirect: "manual", headers: { "Accept-Language": "ja-JP" } });
    assert.equal(unsupported.status, 200);
    assert.match(await unsupported.text(), /<html lang="en"/);
    assert.equal((await fetch(`${baseUrl}/beatmaker-language.js`)).status, 200);

    const workerResponse = await fetch(`${baseUrl}/service-worker.js`);
    assert.match(workerResponse.headers.get("cache-control") ?? "", /no-store/);

    for (const route of routes) {
      const response = await fetch(`${baseUrl}${route}`);
      assert.equal(response.status, 200, `${route} should return 200`);
    }
  } finally {
    server.kill("SIGTERM");
  }
});
