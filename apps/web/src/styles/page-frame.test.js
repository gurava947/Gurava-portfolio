import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const src = join(import.meta.dirname, "..");
const read = (path) => readFileSync(join(src, path), "utf8");

it("gives every page the target of the skip link", () => {
  const pages = ["components", "components/home", "components/site", "components/settings"].flatMap((folder) => (
    readdirSync(join(src, folder)).filter((name) => /(?<!\.test)\.jsx$/.test(name)).map((name) => `${folder}/${name}`)
  ));
  const mains = pages.flatMap((page) => (read(page).match(/<main\b[^>]*>/g) || []).map((tag) => `${page} ${tag}`));
  expect(mains.length).toBeGreaterThan(8);
  expect(mains.filter((tag) => !tag.includes('id="main"'))).toEqual([]);
});

it("keeps the 3D preview in Settings inside its box", () => {
  const rule = read("styles/settings.css").match(/\.settings-scene > \.three-3d-stage\s*{([^}]*)}/)?.[1] || "";
  expect(rule).toContain("position: absolute");
  expect(rule).toContain("z-index: 0");
});
