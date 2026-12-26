import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The site is drawn with one set of values, packages/ui/styles/tokens.css. A style file that brings its own
// text size, corner, shadow or speed starts to drift from the rest of the site, so it fails here.
const ROOTS = [path.resolve(import.meta.dirname), path.resolve(import.meta.dirname, "../../../packages/ui")];
// The certificate page keeps its own design at its owner's request. Projects are other people's pages, in a
// sense: each keeps the look it was built with.
const OWN_DESIGN = /CertificateShowcase\.css$|[\\/]src[\\/]projects[\\/]|[\\/]preview[\\/]|bootstrap-shim\.css$|tokens\.css$|node_modules/;

const styleFiles = ROOTS.flatMap((root) => readdirSync(root, { recursive: true })
  .filter((name) => name.endsWith(".css"))
  .map((name) => path.join(root, name)))
  .filter((file) => !OWN_DESIGN.test(file));

const declarations = (property) => styleFiles.flatMap((file) => {
  const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/@media print\s*\{[\s\S]*?\n\}/g, "");
  return [...css.matchAll(new RegExp(`(?<![\\w-])${property}\\s*:\\s*([^;}]+)`, "g"))]
    .map((match) => ({ file: path.basename(file), value: match[1].trim() }));
});
const listed = (found) => found.map(({ file, value }) => `${file}: ${value}`);

describe("shared design values", () => {
  it("covers the site's style files", () => {
    expect(styleFiles.length).toBeGreaterThan(35);
  });

  it("uses the eight text sizes", () => {
    // Under 11.5px are the miniature pages drawn inside Settings, never text to read. Over 80px are the
    // name, the doorway and the 404, which fill the width they are given.
    const own = declarations("font-size").filter(({ value }) => {
      if (/\bvar\(--|svh|^0$|inherit|em$/.test(value) && !/rem$/.test(value)) return false;
      const sizes = [...value.matchAll(/([\d.]+)rem/g)].map((match) => Number(match[1]) * 16);
      const largest = Math.max(...sizes);
      return largest >= 11.5 && largest <= 80;
    });
    expect(listed(own)).toEqual([]);
  });

  it("uses the four corners and the round one", () => {
    // A frame round something with a shared corner adds the gap between them.
    const own = declarations("border-radius").filter(({ value }) => /(?<![\d.])(?!0px)[\d.]+(px|rem)/.test(value.replace(/calc\(var\(--radius-\d\) \+ \d+px\)/g, "").replace(/var\(--(portfolio|plate)[^)]*\)*/g, "")) && !/^1px$/.test(value));
    expect(listed(own).filter((line) => !line.includes("portfolio-card"))).toEqual([]);
  });

  it("uses the shared movement times", () => {
    const own = declarations("transition").filter(({ value }) => {
      const times = [...value.replace(/var\([^)]*\)/g, "").matchAll(/(?<![\w.-])([\d.]+)(ms|s)\b/g)]
        .map((match) => Number(match[1]) * (match[2] === "s" ? 1000 : 1));
      return times.some((time) => time > 1 && time <= 1100) && !/var\(--(time|fx|shelf|theme)/.test(value);
    });
    expect(listed(own)).toEqual([]);
  });
});
