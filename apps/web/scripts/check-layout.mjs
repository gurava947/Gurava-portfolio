// Opens a running build at every screen size, uses it the way a visitor would, and reports what is wrong.
//
//   npm install --no-save playwright-core@1 axe-core@4
//   node scripts/serve-dist.mjs dist 4180 &
//   node scripts/check-layout.mjs http://127.0.0.1:4180 [--strict]
//
// --strict fails the run when a page scrolls sideways, text is cut off or covered, a control is smaller
// than 24px on a touch screen, a journey step breaks, or axe finds a WCAG 2.2 AA problem.

import { appendFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const origin = process.argv[2] || "http://127.0.0.1:4180";
const strict = process.argv.includes("--strict");
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const SCREENS = [
  { name: "phone 320", width: 320, height: 568, touch: true },
  { name: "phone 360", width: 360, height: 740, touch: true },
  { name: "phone 390", width: 390, height: 844, touch: true },
  { name: "phone 430", width: 430, height: 932, touch: true },
  { name: "phone sideways", width: 844, height: 390, touch: true },
  { name: "tablet 768", width: 768, height: 1024, touch: true },
  { name: "tablet 820", width: 820, height: 1180, touch: true },
  { name: "tablet sideways", width: 1180, height: 820, touch: true },
  { name: "laptop 1366", width: 1366, height: 768 },
  { name: "desktop 1440", width: 1440, height: 900 },
  { name: "desktop 1920", width: 1920, height: 1080 },
  { name: "large 2560", width: 2560, height: 1440 },
];
const PHONE = SCREENS[2];
const DESKTOP = SCREENS[9];
// The search on the projects page, in this version and in the one before it.
const SEARCH = '#catalog-search, main input[role="combobox"]';
// A phone with "Desktop site" switched on lays the page out about 980px wide.
const DESKTOP_SITE = { name: "phone asking for the desktop site", width: 980, height: 1960, touch: true };
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const lines = [];
const problems = [];
const say = (text) => {
  lines.push(text);
  console.log(text);
};
const fail = (text) => {
  problems.push(text);
  say(`  PROBLEM ${text}`);
};

const browser = await chromium.launch({ channel: "chrome" });

async function open(screen, { path = "/", reducedMotion = "reduce", settings, slow = 1 } = {}) {
  const context = await browser.newContext({
    viewport: { width: screen.width, height: screen.height },
    hasTouch: Boolean(screen.touch),
    isMobile: Boolean(screen.touch),
    deviceScaleFactor: screen.touch ? 2 : 1,
    reducedMotion,
  });
  await context.addInitScript(({ saved }) => {
    // The opening plays once per visit and covers the page while it does.
    try {
      sessionStorage.setItem("portfolio-intro-seen", "1");
      if (saved && !localStorage.getItem("portfolio-theme-settings")) localStorage.setItem("portfolio-theme-settings", JSON.stringify(saved));
    } catch { /* Storage is off. */ }
    window.checks = { shift: 0, slowest: 0, slowestName: "" };
    new PerformanceObserver((list) => list.getEntries().forEach((entry) => {
      if (!entry.hadRecentInput) window.checks.shift += entry.value;
    })).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => list.getEntries().forEach((entry) => {
      if (entry.interactionId && entry.duration > window.checks.slowest) {
        window.checks.slowest = entry.duration;
        const target = entry.target?.closest?.("button, a, input") || entry.target;
        window.checks.slowestName = `${entry.name} on ${target?.textContent.trim().slice(0, 30) || target?.className || "?"}, waited ${Math.round(entry.processingStart - entry.startTime)}, ran ${Math.round(entry.processingEnd - entry.processingStart)}`;
      }
    })).observe({ type: "event", buffered: true, durationThreshold: 16 });
  }, { saved: settings });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(`error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" || message.text().startsWith("Part of the page was drawn again")) errors.push(`console: ${message.text().slice(0, 200)}`);
  });
  if (slow > 1) {
    const session = await context.newCDPSession(page);
    await session.send("Emulation.setCPUThrottlingRate", { rate: slow });
  }
  await page.goto(origin + path, { waitUntil: "load" });
  await page.waitForSelector("main h1, main h2", { timeout: 20000 });
  await page.waitForTimeout(500);
  return { context, page, errors };
}

// Runs in the page. `within` limits it to what is on screen, for pinned sections that change on scroll.
function inspect({ within, touch }) {
  const root = document.documentElement;
  const width = root.clientWidth;
  const describe = (el) => {
    const classes = [...el.classList].slice(0, 2).map((name) => `.${name}`).join("");
    const text = (el.innerText || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ")
      // The log is public: no address or phone number in it.
      .replace(/\S+@\S+/g, "(email)").replace(/\+?\d[\d -]{7,}\d/g, "(phone)").slice(0, 32);
    return `${el.tagName.toLowerCase()}${classes}${text ? ` "${text}"` : ""}`;
  };
  const cache = new Map();
  // What each ancestor lets through: its clip box, whether it scrolls, and whether it hides everything.
  const surroundings = (el) => {
    if (!el || el === root) return { box: [-Infinity, -Infinity, Infinity, Infinity], hidden: false, floating: false, scrolls: false };
    if (cache.has(el)) return cache.get(el);
    const up = surroundings(el.parentElement);
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const box = [...up.box];
    const clipsX = style.overflowX !== "visible" && el !== document.body;
    const clipsY = style.overflowY !== "visible" && el !== document.body;
    if (clipsX) { box[0] = Math.max(box[0], rect.left); box[2] = Math.min(box[2], rect.right); }
    if (clipsY) { box[1] = Math.max(box[1], rect.top); box[3] = Math.min(box[3], rect.bottom); }
    const result = {
      box,
      hidden: up.hidden || style.visibility === "hidden" || style.display === "none" || Number(style.opacity) < 0.05
        || el.getAttribute("aria-hidden") === "true" || el.inert || el.classList.contains("visually-hidden") || el.tagName === "NOSCRIPT"
        || (el.tagName === "DETAILS" && !el.open && "closed"),
      floating: up.floating || style.position === "fixed" || style.position === "sticky",
      scrolls: up.scrolls || /auto|scroll/.test(style.overflowX + style.overflowY),
      style,
    };
    if (result.hidden === "closed") result.hidden = false;
    cache.set(el, result);
    return result;
  };

  // Each printed line, no taller than its own line height: a wrapped word would otherwise cover what sits
  // between its two halves, and large letters would cover the line above them.
  const linesOf = (el, range) => {
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || Infinity;
    return [...range.getClientRects()].filter((line) => line.width > 1).map((line) => {
      const spare = Math.max(0, line.height - lineHeight) / 2;
      return { left: line.left, right: line.right, top: line.top + spare, bottom: line.bottom - spare };
    });
  };

  const texts = [];
  document.querySelectorAll("body *").forEach((el) => {
    if (/^(SCRIPT|STYLE|SVG|OPTION|CANVAS|IFRAME)$/i.test(el.tagName) || el.closest("svg")) return;
    const own = [...el.childNodes].filter((node) => node.nodeType === 3 && node.data.trim());
    if (!own.length) return;
    const around = surroundings(el);
    if (around.hidden || !el.checkVisibility()) return;
    const range = document.createRange();
    range.setStart(own[0], 0);
    range.setEnd(own.at(-1), own.at(-1).length);
    const rect = range.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    if (within && (rect.bottom < 0 || rect.top > innerHeight)) return;
    texts.push({ el, rect, around, lines: linesOf(el, range) });
  });

  const wide = [];
  const cut = [];
  const small = [];
  texts.forEach(({ el, rect, around }) => {
    const [left, top, right, bottom] = around.box;
    const seen = Math.min(rect.right, right) - Math.max(rect.left, left);
    if (seen <= 1 || Math.min(rect.bottom, bottom) - Math.max(rect.top, top) <= 1) return;
    if (Math.min(rect.right, right) > width + 1 || Math.max(rect.left, left) < -1) wide.push(describe(el));
    const ellipsis = around.style.textOverflow === "ellipsis" || around.style.webkitLineClamp !== "none"
      || (el.parentElement && getComputedStyle(el.parentElement).webkitLineClamp !== "none");
    if (!around.scrolls && !ellipsis && !el.closest("[data-check-skip]")) {
      if (rect.bottom - bottom > 3 || top - rect.top > 3) cut.push(`${describe(el)} cut by ${Math.round(Math.max(rect.bottom - bottom, top - rect.top))}px high`);
      else if (!within && (rect.right - right > 2 || left - rect.left > 2)) cut.push(`${describe(el)} cut by ${Math.round(Math.max(rect.right - right, left - rect.left))}px wide`);
    }
    if (parseFloat(around.style.fontSize) < 12) small.push(`${describe(el)} ${parseFloat(around.style.fontSize).toFixed(1)}px`);
  });

  // Text that scrolls under a menu or a stacked card is hidden by it, not on top of it.
  const hiddenBetween = (one, two, x, y) => {
    if (x < 0 || y < 0 || x > width || y > innerHeight) return within;
    const stack = document.elementsFromPoint(x, y);
    const places = [stack.indexOf(one.el), stack.indexOf(two.el)].sort((a, b) => a - b);
    if (places[0] < 0) return false;
    // The glass of a menu is drawn by its ::before.
    return stack.slice(places[0], places[1]).flatMap((el) => [getComputedStyle(el), getComputedStyle(el, "::before")]).some((style) => {
      const alpha = Number(style.backgroundColor.match(/[,/]\s*([\d.]+)\)$/)?.[1] ?? (style.backgroundColor === "transparent" ? 0 : 1));
      return alpha > 0.85 || /blur/.test(style.backdropFilter);
    });
  };

  const covered = [];
  const still = texts.filter(({ around }) => within || !around.floating).slice(0, 1400);
  for (let a = 0; a < still.length; a += 1) {
    for (let b = a + 1; b < still.length; b += 1) {
      const one = still[a];
      const two = still[b];
      if (one.around.floating !== two.around.floating) continue;
      if (one.rect.right < two.rect.left || two.rect.right < one.rect.left || one.rect.bottom < two.rect.top || two.rect.bottom < one.rect.top) continue;
      if (one.el.contains(two.el) || two.el.contains(one.el)) continue;
      const crossing = one.lines.some((first) => two.lines.some((second) => {
        const left = Math.max(first.left, second.left, one.around.box[0], two.around.box[0]);
        const right = Math.min(first.right, second.right, one.around.box[2], two.around.box[2]);
        const top = Math.max(first.top, second.top, one.around.box[1], two.around.box[1]);
        const bottom = Math.min(first.bottom, second.bottom, one.around.box[3], two.around.box[3]);
        if (right - left < 6 || bottom - top < 6) return false;
        const area = (line) => (line.right - line.left) * (line.bottom - line.top);
        return ((right - left) * (bottom - top)) / Math.min(area(first), area(second)) > 0.25
          && !hiddenBetween(one, two, (left + right) / 2, (top + bottom) / 2);
      }));
      if (crossing) covered.push(`${describe(one.el)} and ${describe(two.el)}`);
    }
  }

  const tiny = [];
  let below44 = 0;
  if (touch) {
    document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=switch], [role=tab]").forEach((el) => {
      if (surroundings(el).hidden || !el.checkVisibility() || el.disabled) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const label = el.closest("label")?.getBoundingClientRect();
      // A card link is often stretched over its whole card with ::after, and that is what gets tapped.
      const after = getComputedStyle(el, "::after");
      const stretched = after.content !== "none" && after.position === "absolute" && after.pointerEvents !== "none";
      const w = Math.max(rect.width, label?.width || 0, stretched ? parseFloat(after.width) || 0 : 0);
      const h = Math.max(rect.height, label?.height || 0, stretched ? parseFloat(after.height) || 0 : 0);
      // A link inside a sentence is exempt in WCAG 2.5.8.
      if (el.tagName === "A" && getComputedStyle(el).display === "inline" && el.parentElement.innerText.trim() !== el.innerText.trim()) return;
      if (w < 24 || h < 24) tiny.push(`${describe(el)} ${Math.round(w)}x${Math.round(h)}`);
      else if (w < 44 || h < 44) below44 += 1;
    });
  }
  const unique = (list) => [...new Set(list)];
  return {
    sideways: root.scrollWidth - width,
    wide: unique(wide), cut: unique(cut), covered: unique(covered), tiny: unique(tiny), small: unique(small), below44, texts: texts.length,
  };
}

function reportInspection(where, found) {
  if (found.sideways > 0) fail(`${where}: page scrolls sideways by ${found.sideways}px`);
  [["wide", "past the screen edge"], ["cut", "text cut off"], ["covered", "text over text"], ["tiny", "control under 24px"]].forEach(([key, label]) => {
    if (found[key].length) fail(`${where}: ${found[key].length} ${label}: ${found[key].slice(0, 4).join(" | ")}`);
  });
}

async function inspectScreens(paths) {
  say("\n## Layout at every screen size");
  for (const screen of SCREENS) {
    const { context, page } = await open(screen);
    const summary = [];
    for (const path of paths) {
      if (path !== "/") {
        await page.goto(origin + path, { waitUntil: "load" });
        await page.waitForSelector("main h1, main h2", { timeout: 20000 });
        await page.waitForTimeout(400);
      }
      // Sections far down the page have no real layout until they are scrolled to; here all of them do.
      await page.addStyleTag({ content: "* { content-visibility: visible !important; }" });
      const found = await page.evaluate(inspect, { within: false, touch: Boolean(screen.touch) });
      reportInspection(`${screen.name} ${path}`, found);
      summary.push(`${path} text ${found.texts}, under 12px ${found.small.length}, controls under 44px ${found.below44}`);
      if (screen === PHONE && found.small.length) say(`  small text on ${path}: ${found.small.slice(0, 5).join(" | ")}`);
    }
    say(`${screen.name}: ${summary.join("; ")}`);
    await context.close();
  }
}

// With motion on: scroll the home page a bit at a time and look at each stop, pinned sections included.
async function inspectScrolling() {
  say("\n## Home page while scrolling, motion on");
  for (const screen of [SCREENS[1], PHONE, SCREENS[4], SCREENS[5], SCREENS[8], DESKTOP, SCREENS[11]]) {
    const { context, page, errors } = await open(screen, { reducedMotion: "no-preference" });
    const seen = new Map();
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    let stops = 0;
    for (let y = 0; y < height; y += Math.round(screen.height * 0.5)) {
      await page.mouse.wheel(0, stops ? Math.round(screen.height * 0.5) : 0);
      await page.waitForTimeout(stops ? 900 : 2200);
      stops += 1;
      const found = await page.evaluate(inspect, { within: true, touch: false });
      if (found.sideways > 0) seen.set(`page scrolls sideways by ${found.sideways}px`, y);
      [["wide", "past the edge"], ["cut", "cut off"], ["covered", "over other text"]].forEach(([key, label]) => {
        found[key].forEach((item) => { if (!seen.has(`${label}: ${item}`)) seen.set(`${label}: ${item}`, y); });
      });
    }
    const shift = await page.evaluate(() => window.checks.shift);
    say(`${screen.name}: ${stops} stops over ${height}px, layout shift while scrolling ${shift.toFixed(4)}`);
    [...seen].slice(0, 10).forEach(([item, y]) => fail(`${screen.name} at ${y}px: ${item}`));
    if (shift > 0.1) fail(`${screen.name}: layout shift ${shift.toFixed(3)}`);
    errors.forEach((error) => fail(`${screen.name}: ${error}`));
    await context.close();
  }
}

async function frameRate() {
  say("\n## Frames while scrolling the home page (this machine has no graphics card, so WebGL runs on the processor)");
  const noScene = { schema: 5, mode: "dark", customized: true, three3d: { style: "off" } };
  for (const [screen, slow, settings] of [[DESKTOP, 1], [PHONE, 1], [PHONE, 4], [DESKTOP, 1, noScene], [PHONE, 4, noScene]]) {
    const { context, page } = await open(screen, { reducedMotion: "no-preference", slow, settings });
    await page.waitForTimeout(1500);
    const measured = page.evaluate(() => new Promise((done) => {
      const times = [];
      let last = performance.now();
      const until = last + 6000;
      const tick = (now) => {
        times.push(now - last);
        last = now;
        if (now < until) requestAnimationFrame(tick);
        else done(times.slice(1));
      };
      requestAnimationFrame(tick);
    }));
    for (let i = 0; i < 40; i += 1) {
      await page.mouse.wheel(0, 90);
      await page.waitForTimeout(110);
    }
    const times = (await measured).sort((a, b) => a - b);
    const total = times.reduce((sum, value) => sum + value, 0);
    say(`${screen.name}, processor ${slow}x slower${settings ? ", 3D scene off in Settings" : ""}: ${(times.length / (total / 1000)).toFixed(0)} frames a second, 95th percentile frame ${times[Math.floor(times.length * 0.95)].toFixed(0)} ms, slowest ${times.at(-1).toFixed(0)} ms`);
    await context.close();
  }
}

async function journey(screen, slow) {
  say(`\n## Using the site on ${screen.name}, processor ${slow}x slower`);
  const { context, page, errors } = await open(screen, { reducedMotion: "no-preference", slow });
  const worst = { duration: 0, name: "" };
  const step = async (name, run) => {
    await page.evaluate(() => { window.checks.slowest = 0; });
    let result = "";
    try {
      await run();
    } catch (error) {
      result = String(error.message).split("\n")[0];
    }
    await page.waitForTimeout(400);
    const { slowest, slowestName } = await page.evaluate(() => window.checks);
    if (slowest > worst.duration) Object.assign(worst, { duration: slowest, name: `${name}, ${slowestName}` });
    if (result) fail(`${screen.name} journey: ${name}: ${result}`);
    else say(`  ok ${name}, slowest tap ${Math.round(slowest)} ms${slowest > 100 ? ` (${slowestName})` : ""}`);
  };
  const expect = (value, message) => {
    if (!value) throw new Error(message);
  };
  const press = (locator) => (screen.touch ? locator.tap() : locator.click());
  const nav = (path) => page.locator(`header a[href="${path}"], nav a[href="${path}"]`).first();
  await step("the theme switch changes the theme", async () => {
    const before = await page.evaluate(() => document.documentElement.dataset.theme);
    await press(page.locator(".theme-toggle").first());
    await page.waitForFunction((theme) => document.documentElement.dataset.theme !== theme, before, { timeout: 3000 });
    await press(page.locator(".theme-toggle").first());
  });
  await step("Settings can be reached from the menu", async () => {
    expect(await page.locator('header a[href="/settings"], nav a[href="/settings"]').first().isVisible(), "no Settings link in the menu");
  });
  await step("\"How it works\" opens, takes focus, and Escape gives it back", async () => {
    const button = page.locator('button[aria-label^="How it works"], button:has-text("How it works")').first();
    await button.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await press(button);
    await page.locator("dialog[open]").waitFor({ timeout: 3000 });
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog[open]"), null, { timeout: 3000 });
    expect(await page.evaluate(() => document.activeElement?.textContent.includes("How it works") || document.activeElement?.getAttribute("aria-label")?.includes("How it works")), "focus did not return");
  });
  await step("every button on every project card takes the tap", async () => {
    const next = page.locator('#projects .ui-round[aria-label="Next"]');
    const missed = [];
    let tried = 0;
    for (let card = await page.locator(".ui-deck-cards > li").count(); card > 0; card -= 1) {
      await press(next);
      await page.waitForTimeout(1100);
      const buttons = page.locator('.ui-deck-cards > [data-state="active"] :is(a, button)');
      for (let index = 0; index < await buttons.count(); index += 1) {
        tried += 1;
        // To the middle of the screen: at its edge the button could stand behind the bar that stays there.
        const name = await buttons.nth(index).evaluate(async (node) => {
          node.scrollIntoView({ block: "center", behavior: "instant" });
          await new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); });
          const box = node.getBoundingClientRect();
          const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
          return node.contains(hit) ? "" : `${node.getAttribute("aria-label") || node.textContent}, under ${hit?.tagName} ${hit?.className}`;
        });
        if (name) missed.push(name);
      }
    }
    expect(tried > 0 && missed.length === 0, `${tried} tried, not reached: ${missed.join("; ")}`);
  });
  if (screen.width < 768) {
    await step("the menu holds the page still, and a pull closes it", async () => {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(500);
      await press(page.locator(".site-menu-button"));
      await page.locator("dialog[open]").waitFor({ timeout: 3000 });
      await page.waitForTimeout(900);
      const session = await context.newCDPSession(page);
      // One real finger, moved in steps. It rests before it lifts, so nothing runs on.
      const swipe = async (distance) => {
        const x = Math.round(screen.width / 2);
        const from = Math.round(screen.height * 0.6);
        const touch = (type, y) => session.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x, y }] });
        await touch("touchStart", from);
        for (let i = 1; i <= 10; i += 1) {
          await touch("touchMove", from + (distance * i) / 10);
          await page.waitForTimeout(16);
        }
        await page.waitForTimeout(60);
        await touch("touchEnd");
      };
      const place = () => page.evaluate(() => Math.round(window.scrollY));
      const before = await place();
      await swipe(-300);
      const after = await place();
      expect(after === before, `the page behind the menu scrolled from ${before} to ${after}`);
      expect(await page.evaluate(() => Boolean(document.querySelector("dialog[open]"))), "a swipe up closed the menu");
      await swipe(260);
      await page.waitForFunction(() => !document.querySelector("dialog"), null, { timeout: 3000 });
      expect((await place()) === before, `the page moved from ${before} to ${await place()} while the menu closed`);
    });
    await step("a finger on a link in the menu opens that page", async () => {
      await press(page.locator(".site-menu-button"));
      const link = page.locator('dialog[open] a[href="/resume"]').first();
      await link.waitFor({ timeout: 3000 });
      await page.waitForTimeout(900);
      await link.tap({ timeout: 3000 });
      await page.waitForURL("**/resume", { timeout: 5000 });
      await page.goBack();
      await page.waitForURL((url) => url.pathname === "/", { timeout: 5000 });
    });
  }
  await step("the menu opens Projects", async () => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    await press(nav("/projects"));
    await page.waitForURL("**/projects", { timeout: 5000 });
    await page.locator(".lab-project-card").first().waitFor({ timeout: 8000 });
  });
  await step("search narrows the projects", async () => {
    const count = () => page.locator(".lab-project-card").count();
    const all = await count();
    await page.locator(SEARCH).fill("calculator");
    await page.waitForTimeout(700);
    const some = await count();
    expect(some > 0 && some < all, `${all} cards became ${some}`);
  });
  await step("a project opens, and Back returns to the list", async () => {
    await press(page.locator(".lab-project-card a[href^='/projects/']").first());
    await page.waitForURL("**/projects/*", { timeout: 5000 });
    await page.locator("main h1").first().waitFor({ timeout: 8000 });
    await page.goBack();
    await page.locator(SEARCH).waitFor({ timeout: 8000 });
  });
  await step("a certificate opens", async () => {
    await press(nav("/certificates"));
    await page.waitForURL("**/certificates", { timeout: 5000 });
    await press(page.locator("main a[href^='/certificates/']").first());
    await page.waitForURL("**/certificates/*", { timeout: 5000 });
    await page.locator("main h1").first().waitFor({ timeout: 8000 });
  });
  await step("the resume opens", async () => {
    await press(nav("/resume"));
    await page.waitForURL("**/resume", { timeout: 5000 });
    await page.locator("main h1").first().waitFor({ timeout: 8000 });
  });
  await step("a palette can be changed in Settings and undone", async () => {
    await page.goto(`${origin}/settings?section=colour`, { waitUntil: "load" });
    const primary = () => page.evaluate(() => document.documentElement.style.getPropertyValue("--theme-primary"));
    await page.locator(".settings-panel, .design-panels").first().waitFor({ state: "attached", timeout: 8000 });
    await page.evaluate(() => document.querySelectorAll("details").forEach((details) => { details.open = true; }));
    const palette = page.getByRole("button", { name: "Emerald" }).first();
    await palette.waitFor({ timeout: 8000 });
    const before = await primary();
    await press(palette);
    await page.waitForTimeout(400);
    expect((await primary()) !== before, "the colour did not change");
    await press(page.getByRole("button", { name: "Undo", exact: true }).first());
    await page.waitForTimeout(400);
    expect((await primary()) === before, "Undo did not bring the colour back");
  });
  say(`  slowest tap or key press: ${Math.round(worst.duration)} ms (${worst.name})`);
  if (worst.duration > 200) fail(`${screen.name}: slowest interaction took ${Math.round(worst.duration)} ms (${worst.name})`);
  [...new Set(errors)].forEach((error) => fail(`${screen.name} journey: ${error}`));
  await context.close();
}

// Opens each Settings section, looks for one that moves by itself, slides under the menu or puts a label under
// its options, and presses every choice to see that it is taken.
async function settingsPage(screen) {
  say(`\n## Settings on ${screen.name}`);
  const { context, page, errors } = await open(screen, { path: "/settings", reducedMotion: "no-preference" });
  const press = (locator) => (screen.touch ? locator.tap({ timeout: 4000 }) : locator.click({ timeout: 4000 }));
  const links = page.locator(".settings-list a");
  await page.locator("main h1").first().waitFor({ timeout: 15000 });
  if (!(await links.count())) {
    say("  this version has the older Settings page, which this check does not read");
    await context.close();
    return;
  }

  let pressed = 0;
  for (let index = 0; index < await links.count(); index += 1) {
    const name = (await links.nth(index).innerText()).trim();
    try {
      await press(links.nth(index));
      await page.locator(".settings-panel h2", { hasText: name }).waitFor({ timeout: 4000 });
      await page.waitForTimeout(1200);
      const seen = await page.evaluate(async () => {
        const wait = (ms) => new Promise((done) => setTimeout(done, ms));
        const panel = document.querySelector(".settings-panel-rows");
        panel.querySelectorAll("details").forEach((details) => { details.open = true; });
        await wait(700);
        window.scrollBy(0, 260);
        await wait(400);
        const heights = new Set();
        for (let turn = 0; turn < 20; turn += 1) {
          heights.add(Math.round(panel.getBoundingClientRect().height));
          await wait(60);
        }
        const header = document.querySelector(".site-bar").getBoundingClientRect();
        const list = document.querySelector(".settings-list").getBoundingClientRect();
        const box = (node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return range.getBoundingClientRect();
        };
        const crossed = [...panel.querySelectorAll("fieldset.ui-row:not(:has(> .visually-hidden))")].filter((row) => {
          const label = box(row.querySelector("legend"));
          return [...row.querySelectorAll("button")].map((button) => button.getBoundingClientRect())
            .some((button) => label.width > 2 && label.right > button.left + 1 && label.left < button.right - 1
              && label.bottom > button.top + 1 && label.top < button.bottom - 1);
        }).map((row) => row.querySelector("legend").textContent);
        const under = list.height && list.top < header.bottom && list.left < header.right ? header.bottom - list.top : 0;
        return { heights: [...heights], under: Math.round(under), crossed, height: panel.offsetHeight };
      });
      say(`  ${name}: ${seen.height}px tall`);
      if (seen.heights.length > 2) fail(`${screen.name} Settings, ${name}: its height keeps changing: ${seen.heights.join(", ")}`);
      if (seen.under > 2) fail(`${screen.name} Settings, ${name}: the section list is ${seen.under}px under the menu`);
      if (seen.crossed.length) fail(`${screen.name} Settings, ${name}: labels under their options: ${seen.crossed.join(", ")}`);

      const tried = await page.evaluate(async () => {
        const wait = (ms) => new Promise((done) => setTimeout(done, ms));
        const stored = () => localStorage.getItem("portfolio-theme-settings");
        const until = async (test) => {
          for (let turn = 0; turn < 60; turn += 1) {
            if (test()) return true;
            await wait(50);
          }
          return false;
        };
        const panel = document.querySelector(".settings-panel-rows");
        const bad = [];
        let count = 0;
        const titles = () => [...panel.querySelectorAll("fieldset.ui-row > legend")].map((legend) => legend.textContent);
        const rowOf = (title) => [...panel.querySelectorAll("fieldset.ui-row")].find((row) => row.querySelector("legend").textContent === title);
        const choices = (title) => [...(rowOf(title)?.querySelectorAll("button[aria-pressed]") || [])];
        const chosen = (button) => button?.getAttribute("aria-pressed") === "true";
        for (const title of titles()) {
          const first = choices(title).findIndex(chosen);
          for (let place = 0; place < choices(title).length; place += 1) {
            if (chosen(choices(title)[place])) continue;
            const before = stored();
            const label = choices(title)[place].textContent.trim();
            choices(title)[place].click();
            count += 1;
            if (!(await until(() => chosen(choices(title)[place]) && stored() !== before))) bad.push(`${title}: ${label.slice(0, 40)}`);
          }
          // As it was, because one row can decide which others are shown.
          if (first >= 0) choices(title)[first]?.click();
          await wait(120);
        }
        for (const input of panel.querySelectorAll('input[type="range"], input[role="switch"]')) {
          if (!input.isConnected) continue;
          const before = stored();
          const name = input.getAttribute("aria-label") || input.closest("label")?.textContent || input.id;
          if (input.type === "range") {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, input.value === input.max ? input.min : input.max);
            input.dispatchEvent(new Event("input", { bubbles: true }));
          } else {
            input.click();
          }
          count += 1;
          if (!(await until(() => stored() !== before))) bad.push(name);
        }
        return { count, bad };
      });
      pressed += tried.count;
      if (tried.bad.length) fail(`${screen.name} Settings, ${name}: not taken: ${tried.bad.join(" | ")}`);
    } catch (error) {
      fail(`${screen.name} Settings, ${name}: ${String(error.message).split("\n")[0]}`);
    }
  }
  say(`  ${pressed} choices pressed`);

  // What was chosen is still there after a reload.
  const stored = () => page.evaluate(() => localStorage.getItem("portfolio-theme-settings"));
  const before = await stored();
  await page.reload({ waitUntil: "load" });
  await links.first().waitFor({ timeout: 8000 });
  if ((await stored()) !== before) fail(`${screen.name} Settings: a reload changed the stored design`);
  [...new Set(errors)].forEach((error) => fail(`${screen.name} Settings: ${error}`));
  await context.close();
}

async function keyboard() {
  say("\n## Keyboard on the home page");
  const { context, page } = await open(DESKTOP);
  const missing = [];
  let stops = 0;
  for (; stops < 45; stops += 1) {
    await page.keyboard.press("Tab");
    const state = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const ring = (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 1) || style.boxShadow !== "none";
      return {
        name: `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 2).join(".")} "${(el.innerText || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 30)}"`,
        ring,
        visible: rect.width > 0 && rect.bottom > 0 && rect.top < innerHeight,
      };
    });
    if (!state) break;
    if (!state.ring || !state.visible) missing.push(`${state.name}${state.ring ? " is off screen" : " shows no focus ring"}`);
  }
  say(`${stops} Tab stops tried`);
  missing.forEach((item) => fail(`keyboard: ${item}`));
  await context.close();
}

async function reducedMotion() {
  say("\n## A device that asks for less motion");
  const { context, page } = await open(PHONE);
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(1500);
  const running = await page.evaluate(() => document.getAnimations()
    .filter((animation) => animation.playState === "running" && animation.effect?.getComputedTiming().iterations === Infinity)
    .map((animation) => `${animation.animationName || "script"} on ${animation.effect.target?.className || animation.effect.target?.nodeName}`));
  const stage = await page.evaluate(() => Boolean(document.querySelector(".three-3d-stage canvas")));
  say(`endless animations still running: ${running.length}, 3D scene loaded: ${stage}`);
  if (running.length) fail(`reduced motion: ${[...new Set(running)].slice(0, 6).join(" | ")}`);
  await context.close();
}

async function accessibility(paths) {
  say("\n## axe, WCAG 2.2 AA");
  for (const mode of ["dark", "light"]) {
    for (const screen of [PHONE, DESKTOP]) {
      const { context, page } = await open(screen, { settings: { schema: 5, mode } });
      for (const path of paths) {
        if (path !== "/") {
          await page.goto(origin + path, { waitUntil: "load" });
          await page.waitForSelector("main h1, main h2", { timeout: 20000 });
          await page.waitForTimeout(400);
        }
        await page.evaluate(axeSource);
        const { violations, theme } = await page.evaluate(async (tags) => {
          const result = await window.axe.run(document, { runOnly: { type: "tag", values: tags }, iframes: false });
          return {
            theme: document.documentElement.dataset.theme,
            violations: result.violations.map(({ id, impact, nodes }) => ({
              id, impact, count: nodes.length,
              where: nodes.slice(0, 3).map((node) => `${node.target.join(" ")}${id === "color-contrast" ? ` ${node.any[0]?.data?.contrastRatio} (${node.any[0]?.data?.fgColor} on ${node.any[0]?.data?.bgColor})` : ""}`),
            })),
          };
        }, WCAG);
        say(`${theme} ${screen.name} ${path}: ${violations.length ? "" : "nothing found"}`);
        violations.forEach(({ id, impact, count, where }) => fail(`axe ${theme} ${screen.name} ${path}: ${id} (${impact}) x${count}: ${where.join(" | ")}`));
      }
      await context.close();
    }
  }
}

const catalog = await (await fetch(`${origin}/data/catalog.json`)).json();
const project = catalog.projects.find(({ collection }) => collection === "static") || catalog.projects[0];
const PATHS = ["/", "/projects", "/certificates", "/certificates/programming-foundations-with-python", "/resume", `/projects/${project.id}`, "/settings"];

const sections = [
  () => inspectScreens(PATHS),
  inspectScrolling,
  () => journey(PHONE, 4),
  () => journey(DESKTOP, 1),
  () => settingsPage(PHONE),
  () => settingsPage(DESKTOP_SITE),
  () => settingsPage(DESKTOP),
  keyboard,
  reducedMotion,
  frameRate,
  () => accessibility(PATHS),
];
for (const section of sections) {
  try {
    await section();
  } catch (error) {
    fail(`the check itself stopped: ${String(error.message).split("\n")[0]}`);
  }
}
await browser.close();

say(`\n${problems.length} problems`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n### Layout, use and accessibility\n\n\`\`\`\n${lines.join("\n").slice(0, 200_000)}\n\`\`\`\n`);
if (strict && problems.length) process.exitCode = 1;
