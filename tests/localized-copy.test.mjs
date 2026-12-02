import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const [beatmaker, languages] = await Promise.all(["Beatmaker_Cues.html", "beatmaker-language.js"].map(
  (file) => readFile(new URL(`../public/${file}`, import.meta.url), "utf8"),
));

function beatmakerTranslator(locale) {
  const window = {};
  const document = {
    cookie: "",
    title: "Beatmaker Cues Web",
    documentElement: {},
    createTreeWalker: () => ({ nextNode: () => null }),
    querySelectorAll: () => [],
  };
  runInNewContext(languages, {
    window,
    document,
    URLSearchParams,
    NodeFilter: { SHOW_TEXT: 4 },
    navigator: { languages: ["en"] },
    location: { search: `?lang=${locale}` },
  });
  assert.equal(document.documentElement.lang, locale);
  return window.beatmakerText;
}

test("Beatmaker translates help, tooltips and runtime feedback without losing message values", () => {
  const copy = new Set();
  const markup = beatmaker.split("<script")[0];
  for (const [, text] of markup.matchAll(/\b(?:title|aria-label|placeholder)="([^"]+)"/g)) {
    if (!text.startsWith("https://")) copy.add(text);
  }
  for (const [, text] of markup.matchAll(/<li><b>[^<]+<\/b> ([^<]+)<\/li>/g)) copy.add(text);

  const script = beatmaker.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);
  const parsed = ts.createSourceFile("beatmaker.js", script, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  function record(argument) {
    if (ts.isStringLiteral(argument)) copy.add(argument.text);
    if (ts.isConditionalExpression(argument)) {
      record(argument.whenTrue);
      record(argument.whenFalse);
    }
  }
  function walk(node) {
    if (ts.isCallExpression(node) && node.arguments.length && ts.isIdentifier(node.expression)
      && ["ui", "toast"].includes(node.expression.text)) record(node.arguments[0]);
    ts.forEachChild(node, walk);
  }
  walk(parsed);

  const translators = ["fr", "gl", "es"].map(beatmakerTranslator);
  const placeholders = (message) => [...message.matchAll(/\{\w+\}/g)].map(([name]) => name).sort();
  for (const text of copy) {
    const rendered = translators.map((translate) => translate(text));
    assert.ok(rendered.some((message) => message !== text), `Missing translations: ${text}`);
    for (const message of rendered) assert.deepEqual(placeholders(message), placeholders(text), text);
  }

  const marked = ["Repère 3 enregistré à 01:23", "Marca 3 gardada en 01:23", "Marca 3 guardada en 01:23"];
  translators.forEach((translate, index) => {
    assert.equal(translate("Set cue {number} @ {time}", { number: 3, time: "01:23" }), marked[index]);
  });
});
