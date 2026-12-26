// Prints the median of the Lighthouse runs in a folder, one row per page.
//
//   node scripts/report-lighthouse.mjs [folder] [title]

import { appendFileSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const folder = process.argv[2] || ".lighthouseci";
const title = process.argv[3] || "Lighthouse";

const median = (values) => {
  const sorted = values.filter((value) => typeof value === "number").sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const score = (id) => (report) => report.categories[id]?.score * 100;
const audit = (id) => (report) => report.audits[id]?.numericValue;
const size = (type) => (report) => report.audits["resource-summary"]?.details?.items?.find((item) => item.resourceType === type)?.transferSize / 1024;

const COLUMNS = [
  ["Perf", score("performance"), 0],
  ["A11y", score("accessibility"), 0],
  ["Best", score("best-practices"), 0],
  ["SEO", score("seo"), 0],
  ["FCP ms", audit("first-contentful-paint"), 0],
  ["LCP ms", audit("largest-contentful-paint"), 0],
  ["TBT ms", audit("total-blocking-time"), 0],
  ["CLS", audit("cumulative-layout-shift"), 3],
  ["SI ms", audit("speed-index"), 0],
  ["JS KB", size("script"), 0],
  ["CSS KB", size("stylesheet"), 0],
  ["Total KB", size("total"), 0],
];

const reports = readdirSync(folder)
  .filter((name) => /^lhr-.*\.json$/.test(name))
  .map((name) => JSON.parse(readFileSync(join(folder, name), "utf8")));
const pages = Map.groupBy(reports, (report) => new URL(report.requestedUrl || report.finalUrl).pathname);

const rows = [...pages].map(([path, runs]) => [
  path,
  ...COLUMNS.map(([, read, digits]) => {
    const value = median(runs.map(read));
    return value === null ? "n/a" : value.toFixed(digits);
  }),
]);
const table = [["Page", ...COLUMNS.map(([name]) => name)], ["---", ...COLUMNS.map(() => "---:")], ...rows]
  .map((row) => `| ${row.join(" | ")} |`)
  .join("\n");

const [first] = reports;
const conditions = first
  ? `Median of ${pages.values().next().value.length} runs, Lighthouse ${first.lighthouseVersion}, ${first.configSettings.formFactor}, CPU slowed ${first.configSettings.throttling.cpuSlowdownMultiplier}x, ${first.configSettings.throttling.rttMs} ms round trip, ${Math.round(first.configSettings.throttling.throughputKbps)} Kbps.`
  : "No reports found.";

// What cost each page its points, so a low score can be traced without opening the report.
const problems = [...pages].flatMap(([path, runs]) => {
  const [report] = runs;
  return Object.entries(report.categories).flatMap(([category, { auditRefs }]) => auditRefs
    .filter(({ id, weight }) => weight > 0 && report.audits[id].score !== null && report.audits[id].score < 0.9)
    .map(({ id }) => {
      const nodes = (report.audits[id].details?.items || []).slice(0, 4).map((item) => item.fontSize && `${item.fontSize} on ${item.coverage} of the text (${item.selector?.selector || item.selector?.value || item.selector || "inherited"})` || item.node?.selector || item.url || item.description || item.source || "").filter(Boolean);
      return `- ${path} ${category}: ${id} ${Math.round(report.audits[id].score * 100)}${report.audits[id].displayValue ? ` (${report.audits[id].displayValue})` : ""}${nodes.length ? ` ${nodes.join(" ; ")}` : ""}`;
    }));
});
const details = [...pages].flatMap(([path, [report]]) => {
  const element = report.audits["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node
    || report.audits["lcp-breakdown-insight"]?.details?.items?.find((item) => item.type === "node" || item.selector);
  // The real times on this machine, and what was still loading before the largest element appeared.
  // Lighthouse builds its slow-phone estimate from these.
  const seen = report.audits.metrics?.details?.items?.[0] || {};
  const before = (report.audits["network-requests"]?.details?.items || [])
    .filter((item) => item.networkRequestTime <= seen.observedLargestContentfulPaint)
    .map((item) => `${new URL(item.url).pathname.split("/").at(-1) || "page"} ${Math.round(item.transferSize / 1024)} KB at ${Math.round(item.networkRequestTime)}`);
  return [
    ...(element ? [`- ${path} largest element: ${element.selector || element.snippet || ""}`] : []),
    `- ${path} unslowed: first paint ${seen.observedFirstContentfulPaint} ms, largest paint ${seen.observedLargestContentfulPaint} ms, asked for before it: ${before.join(", ")}`,
  ];
});

const text = `### ${title}\n\n${conditions}\n\n${table}\n\n${[...problems, ...details].join("\n")}\n`;
console.log(text);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
