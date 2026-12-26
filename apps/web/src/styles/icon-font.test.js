import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import names from "@portfolio/ui/styles/fonts/icon-names.json";

/* The icon font holds only the icons in icon-names.json. A name outside that list would show up on
 * the page as a word, "arrow_back" instead of an arrow, so every name a component uses is checked. */

const SOURCES = [
  "src/App.jsx",
  "src/components/CardStudio.jsx",
  "src/components/FooterContactWindows.jsx",
  "src/components/ResumePage.jsx",
];

// <MaterialSymbol name="close" />, name={a ? "b" : "c"}, icon="work", icon: "work", and the
// `return "hub"` lines of technologyIcon.
function iconsIn(source) {
  const symbols = [...source.matchAll(/<MaterialSymbol name=(?:"([a-z0-9_]+)"|\{([^}]*)\})/g)];
  return [
    ...symbols.map((match) => match[1]),
    ...symbols.flatMap((match) => [...(match[2] || "").matchAll(/"([a-z0-9_]+)"/g)].map((name) => name[1])),
    ...[...source.matchAll(/\bicon(?:=|: )"([a-z0-9_]+)"/g)].map((match) => match[1]),
    ...[...(source.split("function technologyIcon")[1] || "").split("\n}")[0].matchAll(/return "([a-z0-9_]+)"/g)].map((match) => match[1]),
  ].filter(Boolean);
}

describe("the icon font", () => {
  it.each(SOURCES)("holds every icon %s shows", (path) => {
    const used = iconsIn(readFileSync(path, "utf8"));
    expect(used.filter((name) => !names.includes(name))).toEqual([]);
  });

  it("finds the icons it is meant to check", () => {
    expect(iconsIn(readFileSync("src/components/ResumePage.jsx", "utf8"))).toContain("arrow_back");
    expect(iconsIn(readFileSync("src/components/ResumePage.jsx", "utf8"))).toContain("hub");
  });

  it("stays small", () => {
    expect(readFileSync("../../packages/ui/styles/fonts/icons.woff2").length).toBeLessThan(20 * 1024);
  });
});
