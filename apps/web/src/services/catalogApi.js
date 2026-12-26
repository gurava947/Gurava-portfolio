const CATALOG_CACHE_KEY = "practicefolio.catalog.v9";
const CACHE_TTL = 10 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 15000;
// sessionStorage is roughly 5MB per origin and the catalog is the only large thing in it, so the
// cache needs a ceiling. The serialized catalog runs at about 0.84KB per project (390KB at 463),
// and it grows linearly; above this budget a 4,000-project build would cost a gzip-compressed
// refetch per visit instead of crowding out the profile entry that shares the storage.
const MAX_CACHE_BYTES = 2 * 1024 * 1024;
const detailCache = new Map();
let primedCatalog = null;

function withTimeout(run) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  return run(controller.signal)
    .catch((error) => {
      if (controller.signal.aborted) throw new Error("The data request timed out.");
      throw error;
    })
    .finally(() => window.clearTimeout(timeout));
}

function validateCatalog(payload) {
  if (!payload || !Array.isArray(payload.projects) || payload.projects.length === 0) {
    throw new Error("The catalog did not include any projects.");
  }
  if (!Array.isArray(payload.certificates)) {
    throw new Error("The catalog did not include certificate records.");
  }
  if (!payload.site || !payload.counts) {
    throw new Error("The catalog is missing its site configuration or counts.");
  }
  return payload;
}

function readCache() {
  try {
    const raw = window.sessionStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Number.isFinite(parsed.savedAt) || !parsed.data) return null;
    return { data: parsed.data, isStale: Date.now() - parsed.savedAt > CACHE_TTL };
  } catch (error) {
    console.warn("Unable to read the cached catalog.", error);
    return null;
  }
}

function writeCache(data) {
  let payload = "";
  try {
    payload = JSON.stringify({ savedAt: Date.now(), data });
  } catch (error) {
    console.warn("Unable to prepare the cached catalog.", error);
    return;
  }
  try {
    if (payload.length > MAX_CACHE_BYTES) {
      window.sessionStorage.removeItem(CATALOG_CACHE_KEY);
      return;
    }
    window.sessionStorage.setItem(CATALOG_CACHE_KEY, payload);
  } catch (error) {
    // A rejected write leaves the previous entry in place, so every later navigation would pay the
    // stringify again to fail the same way; dropping it returns the storage to the rest of the app.
    window.sessionStorage.removeItem(CATALOG_CACHE_KEY);
    console.warn("Unable to cache the catalog for this session.", error);
  }
}

// A prerendered page already shows the catalog, so React has to start with the same records in hand.
// The build uses this too, where there is nothing to fetch from.
export function primeCatalog(data) {
  primedCatalog = data;
}

export function readCachedCatalog() {
  return primedCatalog ? { data: primedCatalog, isStale: false } : readCache();
}

function requestCatalog(signal) {
  // src/boot.js asks for the catalog while the scripts are still loading. Its answer is good for one use.
  const early = window.folioCatalog;
  delete window.folioCatalog;
  return early || fetch("/data/catalog.json", { signal, headers: { Accept: "application/json" } });
}

// Saving 400KB of text can wait until the page has nothing better to do.
const whenIdle = (task) => (window.requestIdleCallback ? window.requestIdleCallback(task, { timeout: 4000 }) : task());

export async function fetchCatalog() {
  const cached = readCache();
  try {
    const payload = await withTimeout(async (signal) => {
      const response = await requestCatalog(signal);
      if (!response.ok) throw new Error(`Catalog endpoint returned HTTP ${response.status}.`);
      return response.json();
    });
    const catalog = validateCatalog(payload);
    whenIdle(() => writeCache(catalog));
    return { data: catalog, isStale: false };
  } catch (error) {
    if (cached?.data) return { data: cached.data, isStale: true, error };
    throw error;
  }
}

export async function fetchProjectDetail(id) {
  if (!id) throw new Error("A project id is required.");
  if (detailCache.has(id)) return detailCache.get(id);
  const payload = await withTimeout(async (signal) => {
    const response = await fetch(`/data/projects/${encodeURIComponent(id)}.json`, { signal, headers: { Accept: "application/json" } });
    if (response.status === 404) throw new Error("This project is not in the local catalog.");
    if (!response.ok) throw new Error(`Project endpoint returned HTTP ${response.status}.`);
    return response.json();
  });
  if (!payload || payload.id !== id) throw new Error("The project detail response did not match the requested project.");
  detailCache.set(id, payload);
  return payload;
}
