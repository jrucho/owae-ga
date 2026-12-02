import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const html = await readFile(new URL("../public/Beatmaker_Cues.html", import.meta.url), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const beforeBoot = script.slice(0, script.lastIndexOf("(async function(){"));

function rehearsal() {
  let clock = 0;
  let timerId = 0;
  const timers = new Map();
  const nodes = new Map();
  const node = (id) => {
    if (!nodes.has(id)) nodes.set(id, { textContent: "", setAttribute() {} });
    return nodes.get(id);
  };
  const context = createContext({
    window: { addEventListener() {} },
    document: { addEventListener() {}, querySelector: node },
    performance: { now: () => clock },
    setTimeout: (run, delay) => { timers.set(++timerId, { run, at: clock + delay }); return timerId; },
    clearTimeout: (id) => timers.delete(id),
    requestAnimationFrame() {},
  });
  const run = (code) => runInContext(code, context);
  run(beforeBoot);
  run(`
    const commands = [];
    const media = { id: DEFAULT_VIDEO_ID, length: 0, state: -1, position: 0 };
    loadCues = () => {};
    player = {
      getDuration: () => media.length,
      getVideoData: () => ({ video_id: media.id }),
      getPlayerState: () => media.state,
      getCurrentTime: () => media.position,
      seekTo: (time) => commands.push(["seek", time]),
      playVideo: () => commands.push(["play"]),
      loadVideoById: (id) => commands.push(["load", id]),
    };
    cueState.list = [10, 20, 25];
  `);
  return {
    run,
    commands: () => JSON.parse(run("JSON.stringify(commands)")),
    advance(ms) {
      clock += ms;
      for (const [id, timer] of timers) {
        if (timer.at <= clock) { timers.delete(id); timer.run(); }
      }
    },
  };
}

test("cue hits keep only the newest request until the video is ready", () => {
  const { run, commands } = rehearsal();
  run("jumpToCue(0); jumpToCue(1)");
  assert.deepEqual(commands(), []);
  run("media.length=60; media.state=1; onPlayerReady(player)");
  assert.deepEqual(commands(), [["seek", 20]]);
  run("jumpToCue(2); jumpToCue(0)");
  assert.deepEqual(commands(), [["seek", 20], ["seek", 25], ["seek", 10]]);
});

test("buffering does not drop the last cue or send unnecessary play calls", () => {
  const { run, commands, advance } = rehearsal();
  run("media.length=60; onPlayerReady(player); media.state=3; onPlayerState(3)");
  run("jumpToCue(0); jumpToCue(1); jumpToCue(2)");
  assert.deepEqual(commands(), [["seek", 10]]);
  advance(32);
  assert.deepEqual(commands(), [["seek", 10], ["seek", 25]]);
  run("media.state=2; onPlayerState(2); jumpToCue(1)");
  assert.deepEqual(commands().slice(-2), [["seek", 20], ["play"]]);
});

test("a video switch drops stale seeks and waits for the new video’s duration", () => {
  const { run, commands, advance } = rehearsal();
  run("media.length=90; onPlayerReady(player); media.state=3; onPlayerState(3); jumpToCue(0); jumpToCue(1)");
  run("loadVideoById('ZZ123456789'); updateMeta()");
  advance(40);
  assert.equal(run("duration"), 0);
  assert.deepEqual(commands(), [["seek", 10], ["load", "ZZ123456789"]]);
  run("cueState.list[0]=4; jumpToCue(0); media.id='ZZ123456789'; media.length=6; media.state=1; onPlayerState(1)");
  assert.deepEqual(commands().at(-1), ["seek", 4]);
  assert.equal(run("duration"), 6);
});
