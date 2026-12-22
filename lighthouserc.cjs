// Lighthouse CI budget for Practice.folio.
//
// Calibrated on 2026-10-27 against the production build using Lighthouse's
// mobile preset (4x CPU throttle, slow-4G simulation), two runs per URL. Thresholds sit roughly 15-30%
// above the measured median so a real regression fails the build while normal
// CI noise does not.
//
// assertMatrix is used instead of a single `assertions` block because LHCI forbids combining the
// two, and the catalog route needs an exemption (below). Every entry must therefore list its own
// assertions; keep them in sync.
//
// Re-measured 2026-12-22 with prerendered pages and the scripts held until the first paint: FCP 1.2 to
// 1.5s, LCP 1.65 to 1.96s (2.55s on a certificate page), TBT under 30ms, performance 97 to 100. The
// limits are now the goals the site was built to: performance 90, LCP 2.5s, everything else 95.
//
// Re-measured 2026-10-29 after the 63-exercise batch and the font vendoring. Transfer sizes under
// the mobile preset: every route now shares FCP ~2.5s, scripts 128KB, stylesheets 81KB, fonts 58KB
// (same-origin, content-hashed) and third-party 0KB. The exceptions are the playground, whose
// embedded iframe adds styles and scripts, and /certificates, whose eight certificate posters are
// the heaviest thing on the site at 616KB.

const MIN_SCRIPTS_KB = 160; // measured 128 KB, 218 KB on the playground page
const MIN_STYLES_KB = 100; // measured 81 KB
const MIN_FONTS_KB = 120; // measured 58 KB

const shared = {
  "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
  "resource-summary:script:size": ["error", { maxNumericValue: MIN_SCRIPTS_KB * 1024 }],
  "resource-summary:stylesheet:size": ["error", { maxNumericValue: MIN_STYLES_KB * 1024 }],
  "resource-summary:font:size": ["error", { maxNumericValue: MIN_FONTS_KB * 1024 }],
  "resource-summary:third-party:size": ["error", { maxNumericValue: 90 * 1024 }],
  "categories:accessibility": ["error", { minScore: 0.95 }],
  "categories:best-practices": ["error", { minScore: 0.95 }],
  "categories:seo": ["error", { minScore: 0.95 }],
};

module.exports = {
  ci: {
    collect: {
      // Each main page has its own HTML file, so the pages have to be served the way Vercel does it.
      // LHCI's own static server would send the home page for every address.
      startServerCommand: "node scripts/serve-dist.mjs dist 4181",
      startServerReadyPattern: "Serving",
      url: [
        "http://127.0.0.1:4181/",
        "http://127.0.0.1:4181/projects",
        "http://127.0.0.1:4181/certificates",
        "http://127.0.0.1:4181/resume",
        "http://127.0.0.1:4181/projects/python-playground",
        "http://127.0.0.1:4181/certificates/programming-foundations-with-python",
      ],
      // Two runs: LHCI asserts on the median, which is stable enough on shared
      // runners without the wall clock cost of three runs.
      numberOfRuns: 2,
      settings: {
        chromeFlags: "--headless=new --no-sandbox",
      },
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: "^https?://[^/]+/$",
          assertions: {
            ...shared,
            "first-contentful-paint": ["error", { maxNumericValue: 2000 }],
            "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
            "total-blocking-time": ["error", { maxNumericValue: 200 }],
            "resource-summary:image:size": ["error", { maxNumericValue: 450 * 1024 }],
            "resource-summary:total:size": ["error", { maxNumericValue: 750 * 1024 }],
            "categories:performance": ["error", { minScore: 0.9 }],
          },
        },
        {
          // This route used to report NO_LCP: under the mobile trace the catalogue painted after the
          // observation window closed and the only recorded candidate had been removed on mount, so
          // LCP, TBT and the performance score had to be switched off and the route ran with no
          // timing signal at all. That changed with the background drift moving to a composited
          // transform and the chrome fonts becoming same-origin. Three runs on 2026-10-29 measure
          // FCP 2566ms, LCP 3016ms, TBT 122-141ms and a score of 89-90, so the assertions are back
          // on. Note what LCP now records: the navbar brand, so this guards the shell rather than the
          // catalogue paint - the byte budgets below are what cover the catalogue itself.
          matchingUrlPattern: "^https?://[^/]+/projects$",
          assertions: {
            ...shared,
            "first-contentful-paint": ["error", { maxNumericValue: 2000 }],
            "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
            "total-blocking-time": ["error", { maxNumericValue: 200 }],
            "resource-summary:image:size": ["error", { maxNumericValue: 300 * 1024 }],
            "resource-summary:total:size": ["error", { maxNumericValue: 600 * 1024 }],
            "categories:performance": ["error", { minScore: 0.9 }],
          },
        },
        {
          // Cards use 480px derivatives; certificate detail pages retain the full-resolution image.
          // Keep this budget above the current card-image transfer while catching accidental use of
          // the full-resolution originals on the listing route.
          matchingUrlPattern: "^https?://[^/]+/certificates$",
          assertions: {
            ...shared,
            "first-contentful-paint": ["error", { maxNumericValue: 2000 }],
            "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
            "total-blocking-time": ["error", { maxNumericValue: 200 }],
            "resource-summary:image:size": ["error", { maxNumericValue: 220 * 1024 }],
            "resource-summary:total:size": ["error", { maxNumericValue: 700 * 1024 }],
            "categories:performance": ["error", { minScore: 0.9 }],
          },
        },
        {
          // The icon font used to add 373 KB here. It now holds only the icons in use, 6 KB.
          matchingUrlPattern: "^https?://[^/]+/resume$",
          assertions: {
            ...shared,
            "first-contentful-paint": ["error", { maxNumericValue: 2000 }],
            "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
            "total-blocking-time": ["error", { maxNumericValue: 200 }],
            "resource-summary:total:size": ["error", { maxNumericValue: 500 * 1024 }],
            "categories:performance": ["error", { minScore: 0.9 }],
          },
        },
        {
          // This project page boots the real Pyodide runtime, so it legitimately transfers
          // megabytes: 9.1 MB of the 9.4 MB measured on 2026-12-22 is Python itself. The test server
          // sends the .data and .tar parts uncompressed, so this is the largest it can be. The ceiling
          // guards against growing that further. The stylesheet allowance is
          // above the shared one because the embedded playground iframe carries its own 23KB of
          // styles: main 71KB + playground 23KB + certificate showcase 8KB + detail 2KB = 104KB.
          matchingUrlPattern: "^https?://[^/]+/projects/python-playground$",
          assertions: {
            ...shared,
            "first-contentful-paint": ["error", { maxNumericValue: 6000 }],
            "largest-contentful-paint": ["error", { maxNumericValue: 6500 }],
            "total-blocking-time": ["error", { maxNumericValue: 800 }],
            "resource-summary:script:size": ["error", { maxNumericValue: 300 * 1024 }],
            "resource-summary:stylesheet:size": ["error", { maxNumericValue: 130 * 1024 }],
            "resource-summary:font:size": ["error", { maxNumericValue: 160 * 1024 }],
            "resource-summary:total:size": ["error", { maxNumericValue: 9800 * 1024 }],
            "categories:performance": ["warn", { minScore: 0.7 }],
          },
        },
        {
          matchingUrlPattern:
            "^https?://[^/]+/certificates/programming-foundations-with-python$",
          assertions: {
            ...shared,
            "first-contentful-paint": ["error", { maxNumericValue: 2000 }],
            "largest-contentful-paint": ["error", { maxNumericValue: 3000 }],
            "total-blocking-time": ["error", { maxNumericValue: 200 }],
            "resource-summary:image:size": ["error", { maxNumericValue: 300 * 1024 }],
            "resource-summary:total:size": ["error", { maxNumericValue: 600 * 1024 }],
            "categories:performance": ["error", { minScore: 0.9 }],
          },
        },
      ],
    },
    upload: {
      target: "filesystem",
      outputDir: ".lighthouseci/reports",
    },
  },
};
