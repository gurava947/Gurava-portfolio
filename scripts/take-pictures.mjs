// Takes small pictures of the main pages and prints them as text, so they can be looked at from a job log.
//
//   npm install --no-save playwright-core@1
//   node scripts/serve-dist.mjs dist 4180 &
//   node scripts/take-pictures.mjs http://127.0.0.1:4180

import { chromium } from "playwright-core";

const origin = process.argv[2] || "http://127.0.0.1:4180";
const PHONE = { name: "phone", width: 390, height: 844, touch: true };
const DESKTOP = { name: "desktop", width: 1440, height: 900 };

// Each stop is a page and how far down it to scroll, in screens.
const STOPS = [
  [PHONE, "/", [0, 1, 3, 6, 9, 12, 15, 17]],
  [DESKTOP, "/", [0, 1, 3, 5, 7, 9, 11, 13]],
  [PHONE, "/projects", [0, 1]],
  [DESKTOP, "/projects", [0]],
  [PHONE, "/resume", [0]],
  [DESKTOP, "/resume", [0]],
  [PHONE, "/certificates/programming-foundations-with-python", [0]],
  [PHONE, "/settings", [0]],
  [DESKTOP, "/settings", [0]],
];

const browser = await chromium.launch({ channel: "chrome" });
for (const [screen, path, stops] of STOPS) {
  const context = await browser.newContext({
    viewport: { width: screen.width, height: screen.height },
    hasTouch: Boolean(screen.touch),
    isMobile: Boolean(screen.touch),
    deviceScaleFactor: 1,
  });
  await context.addInitScript(() => {
    try {
      sessionStorage.setItem("portfolio-intro-seen", "1");
    } catch { /* Storage is off. */ }
  });
  const page = await context.newPage();
  await page.goto(origin + path, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  let at = 0;
  for (const stop of stops) {
    for (; at < stop; at += 0.5) {
      await page.mouse.wheel(0, screen.height * 0.5);
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(stop ? 1200 : 300);
    const picture = (await page.screenshot({ type: "jpeg", quality: 42 })).toString("base64");
    const name = `${screen.name}${path === "/" ? "-home" : path.replace(/\W+/g, "-")}-${stop}`;
    console.log(`PICTURE ${name}`);
    for (let i = 0; i < picture.length; i += 8000) console.log(`DATA ${picture.slice(i, i + 8000)}`);
    console.log("END");
  }
  await context.close();
}
await browser.close();
