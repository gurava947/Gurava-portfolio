// Takes small pictures of the main pages and prints them as text, so they can be looked at from a job log.
//
//   npm install --no-save playwright-core@1
//   node scripts/serve-dist.mjs dist 4180 &
//   node scripts/take-pictures.mjs http://127.0.0.1:4180

import { chromium } from "playwright-core";

const origin = process.argv[2] || "http://127.0.0.1:4180";
const PHONE = { name: "phone", width: 390, height: 844, touch: true };
const DESKTOP = { name: "desktop", width: 1440, height: 900 };

// Each stop is the part of the page to bring to the middle of the screen; "top" is the page as it opens.
const HOME = ["top", "#stack", "#about .folio-about-text", ".kinetic", ".folio-skills", "#projects", ".folio-accordion", "#experience .folio-timeline", ".library-map-discs", "#achievements", ".game-field", ".doorway", ".folio-contact"];
const STOPS = [
  [PHONE, "/", HOME],
  [DESKTOP, "/", HOME],
  [PHONE, "/projects", ["top", ".lab-catalog-summary"]],
  [DESKTOP, "/projects", ["top"]],
  [PHONE, "/projects/python-three-hashes", ["top"]],
  [DESKTOP, "/projects/responsive-color-palette", ["top"]],
  [PHONE, "/resume", ["top"]],
  [DESKTOP, "/resume", ["top"]],
  [PHONE, "/certificates/programming-foundations-with-python", ["top"]],
  [PHONE, "/settings", ["top"]],
  [DESKTOP, "/settings", ["top"]],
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
  await page.waitForTimeout(4500);
  for (const [index, stop] of stops.entries()) {
    if (stop !== "top") {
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
  }
  await context.close();
}
await browser.close();
