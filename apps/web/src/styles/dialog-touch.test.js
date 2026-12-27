// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, expect, it } from "vitest";

const read = (file) => readFileSync(resolve(process.cwd(), file), "utf8");

afterEach(() => {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
});

// The header lets touches through to the page beside its bar. The menu opens inside the header.
it("lets a finger reach a dialog that opens inside the header", () => {
  const style = document.createElement("style");
  style.textContent = read("src/styles/site-header.css") + read("../../packages/ui/styles/controls.css");
  document.head.append(style);
  document.body.innerHTML = '<header class="site-header"><dialog class="ui-dialog" open><a href="/projects">Projects</a></dialog></header>';

  expect(getComputedStyle(document.querySelector("header")).pointerEvents).toBe("none");
  expect(getComputedStyle(document.querySelector("dialog")).pointerEvents).toBe("auto");
  expect(getComputedStyle(document.querySelector("a")).pointerEvents).toBe("auto");
});
