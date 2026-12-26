// Turns the built app into one finished HTML file per main page, so a visitor sees the page as soon as
// the HTML and the styles arrive instead of after the scripts and the catalog. Runs after `vite build`.
//
//   node scripts/prerender.mjs [--mode vercel]
//
// dist/index.html becomes the home page, dist/projects.html the projects page and so on. The empty shell
// the app starts from everywhere else is kept as dist/app.html. vercel.json and apps/api/app.js send each
// address to the right file, and src/startPage.jsx decides whether React can take the page over as it is.

import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import react from "@vitejs/plugin-react";
import { JSDOM } from "jsdom";
import { build, transformWithOxc } from "vite";

const root = resolve(import.meta.dirname, "..");
const dist = join(root, "dist");
const work = join(root, "node_modules", ".cache", "prerender");
const ORIGIN = "https://guravaportfolio.vercel.app";
const modeFlag = process.argv.indexOf("--mode");
const mode = modeFlag > 0 ? process.argv[modeFlag + 1] : "production";

// The part of each page that loads on demand, as the manifest names it.
const PAGE_MODULES = {
  home: "src/components/home/HomePage.jsx",
  projects: "src/components/ProjectsCatalog.jsx",
  certificates: "src/components/CertificatesIndex.jsx",
  resume: "src/components/ResumePage.jsx",
  certificate: "src/components/CertificateShowcase.jsx",
};

function filesOf(manifest, name, found = { css: new Set(), js: new Set() }) {
  const entry = manifest[name];
  if (!entry || found.js.has(entry.file)) return found;
  found.js.add(entry.file);
  entry.css?.forEach((file) => found.css.add(file));
  entry.imports?.forEach((next) => filesOf(manifest, next, found));
  return found;
}

// The page reads the address, saved choices and media queries while it draws. In the build the visitor
// is new, so there is an address and nothing else.
function openWindow(pathname) {
  const { window } = new JSDOM("<!doctype html><html><body></body></html>", { url: `${ORIGIN}${pathname}` });
  globalThis.window = window;
  globalThis.document = window.document;
}

function describe(document, { title, description }, pathname) {
  const url = `${ORIGIN}${pathname}`;
  document.title = title;
  const set = (selector, value) => { if (value) document.querySelector(selector)?.setAttribute("content", value); };
  set('meta[name="description"]', description);
  set('meta[property="og:title"]', title);
  set('meta[property="og:description"]', description);
  const canonical = document.createElement("link");
  canonical.rel = "canonical";
  canonical.href = url;
  const address = document.createElement("meta");
  address.setAttribute("property", "og:url");
  address.content = url;
  document.head.append(canonical, address);
}

function addLinks(document, files) {
  const existing = new Set([...document.querySelectorAll("link[href], script[src]")].map((node) => node.getAttribute("href") || node.getAttribute("src")));
  const add = (rel, file) => {
    if (existing.has(`/${file}`)) return;
    const link = document.createElement("link");
    link.rel = rel;
    link.setAttribute("crossorigin", "");
    link.href = `/${file}`;
    document.head.append(link);
  };
  files.css.forEach((file) => add("stylesheet", file));
  files.js.forEach((file) => add("modulepreload", file));
}

await build({
  configFile: false,
  root,
  mode,
  logLevel: "warn",
  plugins: [react()],
  build: { ssr: "src/prerender.jsx", outDir: work, emptyOutDir: true, copyPublicDir: false },
});
const catalog = JSON.parse(await readFile(join(dist, "data", "catalog.json"), "utf8"));
const manifest = JSON.parse(await readFile(join(dist, ".vite", "manifest.json"), "utf8"));
const shell = await readFile(join(dist, "index.html"), "utf8");

const boot = (await transformWithOxc(await readFile(join(root, "src", "boot.js"), "utf8"), "boot.js", { sourcemap: false })).code
  .replace(/^\s*\/\/.*$/gm, "").replace(/\n\s*/g, "\n").trim();
const bootFile = `assets/boot-${createHash("sha256").update(boot).digest("base64url").slice(0, 8)}.js`;
await writeFile(join(dist, bootFile), boot);

openWindow("/");
const app = await import(pathToFileURL(join(work, "prerender.js")).href);
app.primeCatalog(catalog);

const profile = catalog.site.profile.defaultValues;
const pages = [
  { path: "/", file: "index.html", module: "home" },
  { path: "/projects", file: "projects.html", module: "projects" },
  { path: "/certificates", file: "certificates.html", module: "certificates" },
  { path: "/resume", file: "resume.html", module: "resume" },
  ...catalog.certificates.map((certificate) => ({
    path: certificate.route, file: `${certificate.route.slice(1)}.html`, module: "certificate", certificate,
  })),
];

await writeFile(join(dist, "app.html"), shell);
for (const page of pages) {
  openWindow(page.path);
  const html = await app.drawPage();
  if (/<script|<template|hidden="" id="S:/.test(html)) throw new Error(`${page.path} would need an inline script to finish drawing.`);

  const { document } = new JSDOM(shell).window;
  app.applySiteDesign(document.documentElement);
  describe(document, app.describePage(page.path, { profile, counts: { ...catalog.counts, certificates: catalog.certificates.length }, certificate: page.certificate }), page.path);
  addLinks(document, filesOf(manifest, PAGE_MODULES[page.module]));
  document.querySelector("noscript")?.remove();
  const script = document.createElement("script");
  script.src = `/${bootFile}`;
  document.querySelector('meta[name="viewport"]').after(script);
  // src/boot.js turns these into real script and modulepreload tags after the first paint.
  const main = document.querySelector('script[type="module"][src]');
  document.querySelectorAll('link[rel="modulepreload"]').forEach((link) => { link.rel = "later"; });
  const later = document.createElement("link");
  later.rel = "later";
  later.setAttribute("crossorigin", "");
  later.setAttribute("data-main", "");
  later.href = main.getAttribute("src");
  main.replaceWith(later);
  const container = document.getElementById("root");
  container.dataset.page = page.path;
  // Added as text at the end: React has to find its own markup character for character.
  container.textContent = "@@page@@";
  if (page.path === "/") container.insertAdjacentHTML("afterend", app.drawOpening());
  const finished = `<!doctype html>\n${document.documentElement.outerHTML}`.replace("@@page@@", () => html);

  const target = join(dist, page.file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, finished);
  console.log(`${page.path.padEnd(60)} ${(Buffer.byteLength(finished) / 1024).toFixed(0)} KB`);
}
await rm(join(dist, ".vite"), { recursive: true, force: true });
