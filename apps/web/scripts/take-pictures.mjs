// Takes small pictures of the main pages and prints them as text, so they can be looked at from a job log.
//
//   npm install --no-save playwright-core@1
//   node scripts/serve-dist.mjs dist 4180 &
//   node scripts/take-pictures.mjs http://127.0.0.1:4180

import { chromium } from "playwright-core";

const origin = process.argv[2] || "http://127.0.0.1:4180";
const PHONE = { name: "phone", width: 390, height: 844, touch: true };
const TABLET = { name: "tablet", width: 768, height: 1024, touch: true };
const DESKTOP = { name: "desktop", width: 1440, height: 900 };

// Each stop is the part of the page to bring to the middle of the screen; "top" is the page as it opens,
// "press x" goes to the top and presses x, "tap x" presses x where it is, and "down n" scrolls n pixels further.
const HOME = ["top", "#stack", "#about .folio-about-text", ".kinetic", ".folio-skills", "#projects", "down 900", "down 700", "tap .ui-ring-names li:last-child button", "tap .ui-ring-cards > [data-front] .ui-button", "tap .ui-dialog[open] .ui-round", ".folio-accordion", "#experience .folio-timeline", ".library-map-discs", "#achievements", ".game-field", ".doorway", ".folio-contact"];
const STOPS = [
  [PHONE, "/", HOME],
  [DESKTOP, "/", HOME],
  [{ ...PHONE, name: "phone-light", light: true }, "/", ["top", "#stack", ".library-map-discs", ".game-field"]],
  [PHONE, "/projects", ["top", ".lab-catalog-summary"]],
  [DESKTOP, "/projects", ["top"]],
  [PHONE, "/projects/python-three-hashes", ["top"]],
  [DESKTOP, "/projects/responsive-color-palette", ["top"]],
  [PHONE, "/resume", ["top", ".job-match"]],
  [DESKTOP, "/resume", ["top", ".job-match", "press .site-menu-button"]],
  [PHONE, "/certificates/programming-foundations-with-python", ["top"]],
  [PHONE, "/certificates", ["top"]],
  [DESKTOP, "/certificates", ["top"]],
  [PHONE, "/settings", ["top", "press .site-menu-button"]],
  [PHONE, "/settings?section=colour", ["top", ".settings-panel-rows"]],
  [DESKTOP, "/settings", ["top"]],
  [DESKTOP, "/settings?section=light", ["top"]],
  [DESKTOP, "/settings?section=pages", ["top", ".settings-panel-rows"]],
  [PHONE, "/settings?section=pages", ["top"]],
  [DESKTOP, "/settings?section=cards", ["top", ".settings-panel-rows"]],
  [TABLET, "/", ["top", "#projects", "down 900"]],
  [TABLET, "/projects", ["top"]],
  [TABLET, "/settings?section=type", ["top"]],
  [PHONE, "/no-such-page", ["top"]],
];

const browser = await chromium.launch({ channel: "chrome" });

function open(screen) {
  return browser.newContext({
    viewport: { width: screen.width, height: screen.height },
    hasTouch: Boolean(screen.touch),
    isMobile: Boolean(screen.touch),
    deviceScaleFactor: 1,
  });
}

async function print(page, name) {
  const picture = (await page.screenshot({ type: "jpeg", quality: 42 })).toString("base64");
  console.log(`PICTURE ${name}`);
  for (let i = 0; i < picture.length; i += 8000) console.log(`DATA ${picture.slice(i, i + 8000)}`);
  console.log("END");
}

// What the page's canvases are doing: frames in half a second, and how much of each canvas is painted.
async function state(page, name) {
  const found = await page.evaluate(async () => {
    let frames = 0;
    const end = performance.now() + 500;
    await new Promise((done) => {
      const turn = (now) => {
        frames += 1;
        if (now < end) requestAnimationFrame(turn);
        else done();
      };
      requestAnimationFrame(turn);
    });
    const canvases = [...document.querySelectorAll("canvas")].map((canvas) => {
      const box = canvas.getBoundingClientRect();
      const context = canvas.getContext("2d");
      let painted = -1;
      if (context && canvas.width && canvas.height) {
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
        painted = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 20) painted += 1;
      }
      return `${canvas.className || "?"} ${canvas.width}x${canvas.height} at ${Math.round(box.left)},${Math.round(box.top)} ${Math.round(box.width)}x${Math.round(box.height)} painted ${painted}${context?.isContextLost?.() ? " LOST" : ""}`;
    });
    const ring = [...document.querySelectorAll(".ui-ring-cards > li")].map((card) => {
      const box = card.getBoundingClientRect();
      const style = getComputedStyle(card);
      return `${Math.round(box.left)},${Math.round(box.top)} ${Math.round(box.width)}x${Math.round(box.height)} light ${Number(style.opacity).toFixed(2)} ${style.visibility}${card.inert ? "" : " front"}`;
    }).join(" / ");
    return `${ring && `ring ${ring}, `}${frames * 2} frames a second, ${canvases.join("; ")}, lit: ${document.querySelector("[data-lit]")?.className || "none"}, stage ${document.documentElement.dataset.three3dKind || "none"}`;
  });
  console.log(`STATE ${name}: ${found}`);
}

function report(page, name) {
  page.on("pageerror", (error) => console.log(`ERROR ${name}: ${error.message.slice(0, 300)}`));
  page.on("console", (message) => message.type() === "error" && console.log(`ERROR ${name}: ${message.text().slice(0, 300)}`));
}

// The opening, which a visitor sees once.
{
  const context = await open(PHONE);
  const page = await context.newPage();
  report(page, "opening");
  await page.goto(`${origin}/`, { waitUntil: "commit" });
  for (const moment of [1, 2, 3, 4]) {
    await print(page, `opening-${moment}`);
    await page.waitForTimeout(120);
  }
  await context.close();
}

// What a visitor's own recording showed on 2026-12-27: the first moment of a second visit, the first turn of
// a scroll, and the menu while it opens. A slow processor stretches them enough to be seen.
{
  const context = await open(PHONE);
  await context.addInitScript(() => sessionStorage.setItem("portfolio-intro-seen", "1"));
  const page = await context.newPage();
  report(page, "moments");
  const session = await context.newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  // One finger, moved in steps. It rests before it lifts, so the page does not run on.
  const swipe = async (distance) => {
    const touch = (type, y) => session.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x: 195, y }] });
    await touch("touchStart", 600);
    for (let i = 1; i <= 10; i += 1) {
      await touch("touchMove", 600 - (distance * i) / 10);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(60);
    await touch("touchEnd");
    console.log(`STATE moment: a swipe of ${distance} left the page at ${await page.evaluate(() => Math.round(window.scrollY))}`);
  };
  await page.goto(`${origin}/`, { waitUntil: "commit" });
  await page.locator("main h1").first().waitFor();
  await print(page, "moment-start");
  await page.waitForTimeout(7000);
  await print(page, "moment-written");
  await swipe(90);
  await print(page, "moment-leaving");
  await swipe(170);
  await page.waitForTimeout(400);
  await print(page, "moment-flying");
  await page.waitForTimeout(2500);
  await print(page, "moment-next");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(3000);
  await page.locator(".site-menu-button").tap();
  await print(page, "moment-menu-1");
  await page.waitForTimeout(900);
  await print(page, "moment-menu-2");
  const sheet = () => page.evaluate(() => {
    const node = document.querySelector("dialog[open]");
    return node ? `open, ${node.scrollHeight - node.clientHeight} px too long, touch-action ${getComputedStyle(node).touchAction}` : "closed";
  });
  console.log(`STATE moment: menu ${await sheet()}`);
  await swipe(300);
  console.log(`STATE moment: menu ${await sheet()}`);
  await swipe(-200);
  await page.waitForTimeout(1200);
  console.log(`STATE moment: menu ${await sheet()}`);
  await context.close();
}

for (const [screen, path, stops] of STOPS) {
  const context = await open(screen);
  await context.addInitScript(() => {
    try {
      sessionStorage.setItem("portfolio-intro-seen", "1");
    } catch { /* Storage is off. */ }
  });
  const page = await context.newPage();
  const label = `${screen.name}${path === "/" ? "-home" : path.replace(/\W+/g, "-")}`;
  report(page, label);
  await page.goto(origin + path, { waitUntil: "load" });
  if (screen.light) await page.getByRole("button", { name: /light/i }).first().click();
  await page.waitForTimeout(4500);
  for (const [index, stop] of stops.entries()) {
    if (stop.startsWith("press ")) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.locator(stop.slice(6)).first().click();
      await page.waitForTimeout(1500);
    } else if (stop.startsWith("tap ")) {
      await page.locator(stop.slice(4)).first().click();
      await page.waitForTimeout(3000);
    } else if (stop.startsWith("down ")) {
      for (let left = Number(stop.slice(5)); left > 0; left -= 300) {
        await page.mouse.wheel(0, Math.min(left, 300));
        await page.waitForTimeout(140);
      }
      await page.waitForTimeout(1200);
    } else if (stop !== "top") {
      const target = page.locator(stop).first();
      if (!(await target.count())) {
        console.log(`MISSING ${label} ${stop}`);
        continue;
      }
      for (let step = 0; step < 80; step += 1) {
        const box = await target.boundingBox();
        const away = box ? box.y + Math.min(box.height, screen.height) / 2 - screen.height / 2 : 0;
        if (Math.abs(away) < 40) break;
        await page.mouse.wheel(0, Math.max(-screen.height * 0.5, Math.min(screen.height * 0.5, away)));
        await page.waitForTimeout(140);
      }
      await page.waitForTimeout(1800);
    }
    await print(page, `${label}-${String(index).padStart(2, "0")}`);
    await state(page, `${label}-${String(index).padStart(2, "0")} ${stop}`);
  }
  await context.close();
}
await browser.close();
