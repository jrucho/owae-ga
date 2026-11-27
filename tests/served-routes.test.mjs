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

test("serves the homepage and every preserved legacy route", async () => {
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)],
    { stdio: "ignore" },
  );

  try {
    await waitForServer();
    const homepage = await (await fetch(baseUrl)).text();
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
    const catalogue = homepage.match(/<section\b[^>]* id="releases"[\s\S]*?<\/section>/)?.[0];
    assert.ok(catalogue);
    assert.equal([...catalogue.matchAll(/<h3>SALTHICK<\/h3>/g)].length, 1);
    assert.ok(catalogue.indexOf("<h3>SALTHICK</h3>") < catalogue.indexOf("<h3>SOFIÁNIMA</h3>"));
    const catalogueLinks = [...catalogue.matchAll(/<a\b[^>]* href="([^"]+)"/g)].map(([, href]) => href);
    assert.equal(catalogueLinks[0], "https://owaega.bandcamp.com/track/salthick");
    assert.ok(catalogueLinks.every((href) => new URL(href).origin === "https://owaega.bandcamp.com"));

    for (const asset of ["/salthick-cover.webp", "/salthick-film.webp"]) {
      assert.ok(salthick.includes(`src="${asset}"`));
      const response = await fetch(`${baseUrl}${asset}`);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("content-type"), "image/webp");
      await response.body?.cancel();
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
