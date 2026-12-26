// Serves a production build the way Vercel does: the headers from vercel.json, compression, one HTML
// file per prerendered route, and the app shell for every other address.
//
//   node scripts/serve-dist.mjs [folder] [port]

import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";

const root = resolve(process.argv[2] || "dist");
const port = Number(process.argv[3] || 4180);
const config = JSON.parse(readFileSync(new URL("../../../vercel.json", import.meta.url), "utf8"));

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};
const COMPRESSED = new Set([".html", ".js", ".css", ".json", ".svg", ".txt", ".xml", ".wasm"]);

const isFile = (path) => existsSync(path) && statSync(path).isFile();

function find(pathname) {
  const wanted = normalize(join(root, decodeURIComponent(pathname)));
  if (!wanted.startsWith(root)) return null;
  if (pathname !== "/" && isFile(wanted)) return wanted;
  const page = pathname === "/" ? join(root, "index.html") : `${wanted}.html`;
  if (isFile(page)) return page;
  // A missing file is a 404. Anything else is an address the app handles itself.
  if (extname(pathname)) return null;
  return [join(root, "app.html"), join(root, "index.html")].find(isFile) || null;
}

const headerRules = config.headers.map(({ source, headers }) => ({ pattern: new RegExp(`^${source}$`), headers }));
const bodies = new Map();

function encode(file, accepts) {
  const extension = extname(file);
  const encoding = !COMPRESSED.has(extension) ? "" : /\bbr\b/.test(accepts) ? "br" : /\bgzip\b/.test(accepts) ? "gzip" : "";
  const key = `${encoding}:${file}`;
  if (!bodies.has(key)) {
    const raw = readFileSync(file);
    bodies.set(key, encoding === "br"
      ? brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })
      : encoding === "gzip" ? gzipSync(raw) : raw);
  }
  return { encoding, body: bodies.get(key) };
}

createServer((request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const file = find(pathname);
  headerRules.filter(({ pattern }) => pattern.test(pathname)).forEach(({ headers }) => {
    headers.forEach(({ key, value }) => {
      // A browser on plain http://localhost would upgrade its next request and fail.
      if (key !== "Strict-Transport-Security") response.setHeader(key, value);
    });
  });
  if (!file) {
    response.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
    return;
  }
  const { encoding, body } = encode(file, String(request.headers["accept-encoding"] || ""));
  response.setHeader("Content-Type", TYPES[extname(file)] || "application/octet-stream");
  if (encoding) response.setHeader("Content-Encoding", encoding);
  response.setHeader("Vary", "Accept-Encoding");
  response.setHeader("Content-Length", body.length);
  response.writeHead(200).end(request.method === "HEAD" ? undefined : body);
}).listen(port, "127.0.0.1", () => console.log(`Serving ${root} on http://127.0.0.1:${port}`));
