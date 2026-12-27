// Scrolls a running build the way a visitor would and reports how long each frame takes to make.
//
//   npm install --no-save playwright-core@1
//   node scripts/serve-dist.mjs dist 4180 &
//   node scripts/measure-frames.mjs after=http://127.0.0.1:4180 [before=http://127.0.0.1:4181]
//
// Give it two builds to compare them on one machine. Two machines are too different for that.
//
// A test browser shows 60 frames a second at most, so a 90, 120 or 144 Hz screen cannot be seen in it.
// Two things can be measured instead: how many frames a second the page reaches with that limit taken
// off, and how much work one frame takes. A frame has 11.1 ms at 90 Hz, 8.3 at 120 and 6.9 at 144.

import { appendFileSync } from "node:fs";
import { chromium } from "playwright-core";

const given = process.argv.slice(2).map((text) => text.split("="));
const BUILDS = given.length ? given.map(([label, ...rest]) => ({ label, origin: rest.join("=") })) : [{ label: "build", origin: "http://127.0.0.1:4180" }];
const RATES = [60, 90, 120, 144];
const PHONE = { name: "phone", width: 390, height: 844, touch: true };
const DESKTOP = { name: "desktop", width: 1440, height: 900 };
const CASES = [
  { screen: PHONE, path: "/", slow: 1 },
  { screen: PHONE, path: "/", slow: 4 },
  { screen: PHONE, path: "/projects", slow: 1 },
  { screen: DESKTOP, path: "/", slow: 1 },
];
const UNLIMITED = ["--disable-frame-rate-limit", "--disable-gpu-vsync"];
const MEASURED_MS = 4000;
const ROUNDS = 3;
// Main-thread steps of one frame, then the work of the other threads.
const STEPS = ["FireAnimationFrame", "UpdateLayoutTree", "Layout", "PrePaint", "Paint", "Layerize", "Commit", "RasterTask", "GPUTask"];

const lines = [];
const say = (text) => {
  lines.push(text);
  console.log(text);
};

async function open(browser, { screen, path, slow, origin }) {
  const context = await browser.newContext({
    viewport: { width: screen.width, height: screen.height },
    hasTouch: Boolean(screen.touch),
    isMobile: Boolean(screen.touch),
    deviceScaleFactor: screen.touch ? 2 : 1,
    reducedMotion: "no-preference",
  });
  // The opening plays once per visit and covers the page while it does.
  await context.addInitScript(() => {
    try { sessionStorage.setItem("portfolio-intro-seen", "1"); } catch { /* Storage is off. */ }
  });
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  if (slow > 1) await session.send("Emulation.setCPUThrottlingRate", { rate: slow });
  await page.goto(origin + path, { waitUntil: "load" });
  await page.waitForSelector("main h1, main h2", { timeout: 20000 });
  await page.waitForTimeout(1500);
  return { context, page, session };
}

// Scrolls for this long with a real finger or a real wheel. The browser's own "scroll gesture" command does
// nothing in a test browser without a window, which is why the distance is checked at the end.
async function travel({ page, session }, screen, ms) {
  const x = Math.round(screen.width / 2);
  const until = Date.now() + ms;
  if (!screen.touch) {
    while (Date.now() < until) {
      await session.send("Input.dispatchMouseEvent", { type: "mouseWheel", x, y: Math.round(screen.height / 2), deltaX: 0, deltaY: 60 });
      await page.waitForTimeout(50);
    }
    return;
  }
  const touch = (type, y) => session.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x, y }] });
  const low = Math.round(screen.height * 0.8);
  while (Date.now() < until) {
    await touch("touchStart", low);
    for (let i = 1; i <= 30 && Date.now() < until; i += 1) {
      await touch("touchMove", low - i * 16);
      await page.waitForTimeout(12);
    }
    await touch("touchEnd");
  }
}

// Four seconds of scrolling, after a first short one that wakes up whatever waits for use.
async function scroll(opened, screen) {
  const { page } = opened;
  await travel(opened, screen, 400);
  await page.waitForTimeout(2500);
  const from = await page.evaluate(() => {
    window.frameTimes = [];
    let last = 0;
    const tick = (now) => {
      if (last) window.frameTimes.push(now - last);
      last = now;
      window.frameLoop = window.requestAnimationFrame(tick);
    };
    window.frameLoop = window.requestAnimationFrame(tick);
    return window.scrollY;
  });
  await travel(opened, screen, MEASURED_MS);
  const [times, to] = await page.evaluate(() => {
    window.cancelAnimationFrame(window.frameLoop);
    return [window.frameTimes, window.scrollY];
  });
  if (to - from < 1000) say(`WARNING: the page moved only ${Math.round(to - from)} px, so these frames are not scrolling`);
  else if (!distances.has(screen.name)) distances.set(screen.name, Math.round(to - from));
  return times;
}

const distances = new Map();
const nameOf = ({ screen, path, slow, label }) => `${label}: ${screen.name} ${path}${slow > 1 ? `, processor ${slow}x slower` : ""}`;
const ALL = CASES.flatMap((item) => BUILDS.map((build) => ({ ...item, ...build })));

async function reach() {
  say("\n## Frames a second with the browser's own limit taken off");
  say(`| page | frames a second | ${RATES.map((rate) => `fit ${rate} Hz`).join(" | ")} | 95th percentile | slowest |`);
  say(`|---|---|${RATES.map(() => "---|").join("")}---|---|`);
  const browser = await chromium.launch({ channel: "chrome", args: UNLIMITED });
  // A shared machine has slow moments, so the builds take turns and the middle round of each counts.
  const rounds = new Map(ALL.map((item) => [nameOf(item), []]));
  for (let round = 0; round < ROUNDS; round += 1) {
    for (const item of ALL) {
      const opened = await open(browser, item);
      const times = (await scroll(opened, item.screen)).sort((a, b) => a - b);
      rounds.get(nameOf(item)).push({ times, rate: times.length / (times.reduce((sum, value) => sum + value, 0) / 1000) });
      await opened.context.close();
    }
  }
  await browser.close();
  rounds.forEach((all, name) => {
    all.sort((a, b) => a.rate - b.rate);
    const { times, rate: reached } = all[Math.floor(all.length / 2)];
    const fit = RATES.map((rate) => `${Math.round((times.filter((value) => value <= 1000 / rate + 0.3).length / times.length) * 100)}%`);
    say(`| ${name} | ${reached.toFixed(0)} (${all[0].rate.toFixed(0)} to ${all.at(-1).rate.toFixed(0)}) | ${fit.join(" | ")} | ${times[Math.floor(times.length * 0.95)].toFixed(1)} ms | ${times.at(-1).toFixed(0)} ms |`);
  });
}

async function work() {
  say("\n## Work in one frame, in ms (the first number is everything on the page's main thread)");
  say(`| page | frames | main thread | ${STEPS.join(" | ")} |`);
  say(`|---|---|---|${STEPS.map(() => "---|").join("")}`);
  const scripts = [];
  const browser = await chromium.launch({ channel: "chrome" });
  for (const item of ALL) {
    const opened = await open(browser, item);
    await opened.session.send("Profiler.enable");
    await browser.startTracing(opened.page, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "toplevel"] });
    await opened.session.send("Profiler.start");
    const times = await scroll(opened, item.screen);
    const { profile } = await opened.session.send("Profiler.stop");
    const { traceEvents } = JSON.parse((await browser.stopTracing()).toString());
    // The recording also holds the short first scroll and the pause after it, so only its end counts.
    const lastFrame = traceEvents.reduce((latest, event) => (event.name === "FireAnimationFrame" ? Math.max(latest, event.ts) : latest), 0);
    const from = lastFrame - times.reduce((sum, value) => sum + value, 0) * 1000;
    const main = new Set(traceEvents
      .filter((event) => event.name === "thread_name" && event.args?.name === "CrRendererMain")
      .map((event) => `${event.pid}:${event.tid}`));
    const spent = new Map();
    traceEvents.forEach((event) => {
      if (event.ph !== "X" || event.ts < from) return;
      const name = event.name === "RunTask" && main.has(`${event.pid}:${event.tid}`) ? "main" : event.name;
      spent.set(name, (spent.get(name) || 0) + event.dur / 1000);
    });
    const each = (name) => ((spent.get(name) || 0) / times.length).toFixed(2);
    say(`| ${nameOf(item)} | ${times.length} | ${each("main")} | ${STEPS.map(each).join(" | ")} |`);

    const nodes = new Map(profile.nodes.map((node) => [node.id, node.callFrame]));
    const self = new Map();
    profile.samples.forEach((id, index) => {
      const { functionName, url, lineNumber, columnNumber } = nodes.get(id);
      if (!url.startsWith("http")) return;
      const key = `${url.split("/").at(-1)} ${functionName || "(unnamed)"} ${lineNumber + 1}:${columnNumber}`;
      self.set(key, (self.get(key) || 0) + profile.timeDeltas[index] / 1000);
    });
    const top = [...self].sort((a, b) => b[1] - a[1]).slice(0, 8);
    scripts.push(`${nameOf(item)}: ${top.map(([key, ms]) => `${key} ${ms.toFixed(0)} ms`).join("; ")}`);
    await opened.context.close();
  }
  await browser.close();
  say("\nMost script time over the whole recording:");
  scripts.forEach((line) => say(`- ${line}`));
}

// The theme switch repaints the whole page, so it is the heaviest tap on the site.
async function recolor() {
  say("\n## One tap on the theme switch, in ms (the work of the 700 ms after it)");
  say(`| page | theme changed after | longest task | main thread | ${STEPS.join(" | ")} |`);
  say(`|---|---|---|---|${STEPS.map(() => "---|").join("")}`);
  const browser = await chromium.launch({ channel: "chrome" });
  for (const item of ALL.filter(({ path }) => path === "/")) {
    const opened = await open(browser, item);
    const { page } = opened;
    // The first tap also loads whatever waits for use, so the second one is measured.
    const press = () => page.evaluate(() => document.querySelector(".theme-toggle").click());
    await press();
    await page.waitForTimeout(3000);
    await browser.startTracing(page, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "toplevel"] });
    const after = await page.evaluate(() => new Promise((done) => {
      const from = performance.now();
      new MutationObserver((_, observer) => {
        observer.disconnect();
        done(performance.now() - from);
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      document.querySelector(".theme-toggle").click();
    }));
    await page.waitForTimeout(700);
    const { traceEvents } = JSON.parse((await browser.stopTracing()).toString());
    const main = new Set(traceEvents
      .filter((event) => event.name === "thread_name" && event.args?.name === "CrRendererMain")
      .map((event) => `${event.pid}:${event.tid}`));
    const spent = new Map();
    let longest = 0;
    traceEvents.forEach((event) => {
      if (event.ph !== "X") return;
      const task = event.name === "RunTask" && main.has(`${event.pid}:${event.tid}`);
      if (task) longest = Math.max(longest, event.dur / 1000);
      const name = task ? "main" : event.name;
      spent.set(name, (spent.get(name) || 0) + event.dur / 1000);
    });
    const total = (name) => (spent.get(name) || 0).toFixed(0);
    say(`| ${nameOf(item)} | ${after.toFixed(0)} | ${longest.toFixed(0)} | ${total("main")} | ${STEPS.map(total).join(" | ")} |`);
    await opened.context.close();
  }
  await browser.close();
}

// How long a visitor waits until the screen answers a tap on the theme switch. A pair is a second tap while
// the page still changes colour from the first one.
async function answer() {
  say("\n## From a tap on the theme switch to the next picture, in ms (middle of five rounds, least to most)");
  say("| page | first tap | later tap | second tap of a quick pair |");
  say("|---|---|---|---|");
  const browser = await chromium.launch({ channel: "chrome" });
  const items = ALL.filter(({ path }) => path === "/");
  const rounds = new Map(items.map((item) => [nameOf(item), [[], [], []]]));
  const busy = [];
  for (let round = 0; round < 5; round += 1) {
    for (const item of items) {
      const opened = await open(browser, item);
      const { page } = opened;
      await page.evaluate(() => {
        window.taps = [];
        new PerformanceObserver((list) => list.getEntries().forEach((entry) => {
          if (entry.interactionId) window.taps.push([entry.interactionId, entry.duration]);
        })).observe({ type: "event", durationThreshold: 16 });
        // What kept the page busy around the first tap, by script.
        window.busy = [];
        try {
          new PerformanceObserver((list) => list.getEntries().forEach((frame) => {
            const scripts = frame.scripts.map((script) => `${script.sourceURL.split("/").pop()} ${script.sourceFunctionName || script.invoker} ${Math.round(script.duration)}`);
            window.busy.push(`${Math.round(frame.duration)} ms (styles and layout ${Math.round(frame.startTime + frame.duration - (frame.styleAndLayoutStart || frame.startTime + frame.duration))}): ${scripts.join(", ") || "no script"}`);
          })).observe({ type: "long-animation-frame" });
        } catch { /* An older browser. */ }
      });
      const button = page.locator(".theme-toggle").first();
      const tap = () => (item.screen.touch ? button.tap() : button.click());
      // One tap is several events. The longest of them is what the visitor waits for.
      const waits = async () => {
        await page.waitForTimeout(3000);
        return page.evaluate(() => {
          const longest = new Map();
          window.taps.splice(0).forEach(([id, ms]) => longest.set(id, Math.max(ms, longest.get(id) || 0)));
          return [...longest.values()];
        });
      };
      const [first, later, pair] = rounds.get(nameOf(item));
      await tap();
      first.push((await waits()).at(-1) ?? 0);
      if (round === 0) busy.push(`- ${nameOf(item)}: ${(await page.evaluate(() => window.busy.splice(0))).slice(0, 5).join("; ") || "nothing over 50 ms"}`);
      await tap();
      later.push((await waits()).at(-1) ?? 0);
      const theme = await page.evaluate(() => document.documentElement.dataset.theme);
      await tap();
      await page.waitForFunction((before) => document.documentElement.dataset.theme !== before, theme);
      await tap();
      pair.push(Math.max(0, ...(await waits())));
      await opened.context.close();
    }
  }
  await browser.close();
  rounds.forEach((columns, name) => {
    const cells = columns.map((all) => {
      all.sort((a, b) => a - b);
      return `${all[Math.floor(all.length / 2)]} (${all[0]} to ${all.at(-1)})`;
    });
    say(`| ${name} | ${cells.join(" | ")} |`);
  });
  say("\nLong frames after the first tap, first round:");
  busy.forEach((line) => say(line));
}

// The menu of a phone: how long after the tap its sheet stands still, and the longest wait between two frames
// on the way there. The page behind it is long, so this is where a window can make a phone stop.
async function menu() {
  say("\n## From a tap on the phone's menu button until the menu stands still, in ms (middle of five rounds, least to most)");
  say("| page | menu ready | longest wait between frames | styles | layout | paint |");
  say("|---|---|---|---|---|---|");
  const browser = await chromium.launch({ channel: "chrome" });
  const items = ALL.filter(({ path, screen }) => path === "/" && screen.touch);
  const rounds = new Map(items.map((item) => [nameOf(item), [[], [], [], [], []]]));
  for (let round = 0; round < 5; round += 1) {
    for (const item of items) {
      const opened = await open(browser, item);
      const { page } = opened;
      await page.waitForTimeout(2500);
      await browser.startTracing(page, { categories: ["devtools.timeline"] });
      const times = await page.evaluate(() => new Promise((done) => {
        const from = performance.now();
        let last = from;
        let longest = 0;
        const turn = () => {
          const now = performance.now();
          longest = Math.max(longest, now - last);
          last = now;
          const sheet = document.querySelector("dialog[open]");
          const moving = !sheet || getComputedStyle(sheet).transform !== "none" || getComputedStyle(sheet).opacity !== "1";
          if (moving && now - from < 8000) requestAnimationFrame(turn);
          else done([now - from, longest]);
        };
        document.querySelector(".site-menu-button").click();
        requestAnimationFrame(turn);
      }));
      const { traceEvents } = JSON.parse((await browser.stopTracing()).toString());
      const spent = (name) => traceEvents.reduce((sum, event) => (event.ph === "X" && event.name === name ? sum + event.dur / 1000 : sum), 0);
      [...times, spent("UpdateLayoutTree"), spent("Layout"), spent("Paint")].forEach((value, i) => rounds.get(nameOf(item))[i].push(value));
      await opened.context.close();
    }
  }
  await browser.close();
  rounds.forEach((columns, name) => {
    const cells = columns.map((all) => {
      all.sort((a, b) => a - b);
      return `${all[2].toFixed(0)} (${all[0].toFixed(0)} to ${all.at(-1).toFixed(0)})`;
    });
    say(`| ${name} | ${cells.join(" | ")} |`);
  });
}

await menu();
await reach();
await work();
await recolor();
await answer();
say(`\nScrolled in the measured ${MEASURED_MS / 1000} seconds: ${[...distances].map(([name, px]) => `${name} ${px} px`).join(", ")}`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);
