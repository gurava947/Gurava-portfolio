import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { after, before, test } from "node:test";
import { createApp } from "../app.js";
import { DATABASE_NAME, openDatabase } from "../db/connection.js";
import { migrateDatabase } from "../db/migrate.js";
import { seedDatabase } from "../db/seed.js";
import { createProjectRepository } from "../repositories/projectRepository.js";
import { createSettingsRepository } from "../repositories/settingsRepository.js";
import { createPortfolioRepository } from "../repositories/portfolioRepository.js";

// A publish rewrites data/catalog.json in place — same URL, new bytes. These tests pin the
// response headers that decide whether a returning visitor sees the new records or a stale copy.
let database;
let server;
let baseUrl;
let staticRoot;
let previousNodeEnv;

before(async () => {
  previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  staticRoot = join(tmpdir(), `portfolio-static-${process.pid}-${Date.now()}`);
  await mkdir(join(staticRoot, "data", "projects"), { recursive: true });
  await mkdir(join(staticRoot, "assets"), { recursive: true });
  await mkdir(join(staticRoot, ".well-known"), { recursive: true });
  await writeFile(join(staticRoot, "index.html"), "<!doctype html><title>Practice.folio</title>");
  await writeFile(join(staticRoot, "data", "catalog.json"), JSON.stringify({ version: 2, hello: "new" }));
  await writeFile(join(staticRoot, "data", "projects", "p-1.json"), JSON.stringify({ id: "p-1" }));
  await writeFile(join(staticRoot, "assets", "index-abcd1234.js"), "console.log(1)");
  await writeFile(join(staticRoot, ".well-known", "ard.json"), JSON.stringify({ specVersion: "1.0" }));

  database = openDatabase(":memory:");
  migrateDatabase(database);
  seedDatabase(database);
  const app = createApp({
    database: {
      projectRepository: createProjectRepository(database),
      settingsRepository: createSettingsRepository(database),
      portfolioRepository: createPortfolioRepository(database),
    },
    databaseName: DATABASE_NAME,
    staticDirectory: staticRoot,
  });
  server = createServer(app);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (database) database.close();
  if (staticRoot) await rm(staticRoot, { recursive: true, force: true });
  if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previousNodeEnv;
});

async function cacheControl(path) {
  const response = await fetch(`${baseUrl}${path}`);
  assert.equal(response.status, 200, `${path} should be served`);
  return response.headers.get("cache-control");
}

test("revalidates the catalog and project data instead of holding a stale copy", async () => {
  assert.equal(await cacheControl("/data/catalog.json"), "public, max-age=0, must-revalidate");
  assert.equal(await cacheControl("/data/projects/p-1.json"), "public, max-age=0, must-revalidate");
});

test("revalidates the HTML shell so a deploy stops serving the previous build", async () => {
  assert.equal(await cacheControl("/index.html"), "public, max-age=0, must-revalidate");
});

test("keeps content-hashed bundles immutable", async () => {
  assert.equal(await cacheControl("/assets/index-abcd1234.js"), "public, max-age=31536000, immutable");
});

test("serves and revalidates dot-prefixed discovery manifests", async () => {
  const response = await fetch(`${baseUrl}/.well-known/ard.json`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /application\/json/);
  assert.equal(response.headers.get("cache-control"), "public, max-age=0, must-revalidate");
  assert.deepEqual(await response.json(), { specVersion: "1.0" });
});

test("sends each main page its own finished HTML and everything else the app shell", async () => {
  await mkdir(join(staticRoot, "certificates"), { recursive: true });
  await writeFile(join(staticRoot, "app.html"), "shell");
  await writeFile(join(staticRoot, "projects.html"), "projects page");
  await writeFile(join(staticRoot, "certificates", "static-website.html"), "certificate page");

  const read = async (path) => {
    const response = await fetch(`${baseUrl}${path}`);
    assert.equal(response.status, 200, `${path} should be served`);
    assert.equal(response.headers.get("cache-control"), "public, max-age=0, must-revalidate");
    return response.text();
  };
  assert.match(await read("/"), /Practice\.folio/);
  assert.equal(await read("/projects"), "projects page");
  assert.equal(await read("/certificates/static-website"), "certificate page");
  assert.equal(await read("/projects/python-playground"), "shell");
  assert.equal(await read("/settings"), "shell");
  assert.equal(await read("/..%2f..%2fpackage"), "shell");
});

test("lists every prerendered page for Vercel", async () => {
  const project = join(import.meta.dirname, "../../..");
  const { rewrites } = JSON.parse(await readFile(join(project, "vercel.json"), "utf8"));
  const { certificates } = JSON.parse(await readFile(join(project, "apps/web/public/data/catalog.json"), "utf8"));
  const expected = ["/projects", "/certificates", "/resume", ...certificates.map(({ route }) => route)]
    .map((route) => ({ source: route, destination: `${route}.html` }));
  assert.deepEqual(rewrites, [...expected, { source: "/(.*)", destination: "/app.html" }]);
});
