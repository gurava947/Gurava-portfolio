import { readFileSync } from "node:fs";
import { act, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { PORTFOLIO } from "./data/portfolio";
import { drawOpening, drawPage, primeCatalog } from "./prerender";
import { canKeepPage } from "./startPage";

const catalog = JSON.parse(readFileSync("public/data/catalog.json", "utf8"));
// The build and the browser never run in one process outside this test.
const ONLY_HERE = "Detected multiple renderers concurrently rendering the same context provider";
const settle = () => act(async () => { await new Promise((resolve) => { setTimeout(resolve, 60); }); });

let container;
let root;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.scrollTo = () => {};
  HTMLCanvasElement.prototype.getContext = () => null;
});

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  primeCatalog(catalog);
  container = document.createElement("div");
  document.body.replaceChildren(container);
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  primeCatalog(null);
  vi.restoreAllMocks();
});

async function takeOver(path) {
  window.history.replaceState(null, "", path);
  container.innerHTML = await drawPage();
  container.dataset.page = path;
  const before = container.querySelector("h1");
  const complaints = [];
  vi.spyOn(console, "error").mockImplementation((...args) => complaints.push(args.map(String).join(" ").slice(0, 900)));
  await act(async () => {
    root = hydrateRoot(container, <StrictMode><App /></StrictMode>, {
      onRecoverableError: (error) => complaints.push(String(error)),
    });
  });
  await settle();
  return { before, complaints: complaints.filter((text) => !text.startsWith(ONLY_HERE)) };
}

describe("a prerendered page", () => {
  it.each([
    "/", "/projects", "/certificates", "/resume", catalog.certificates[0].route,
  ])("%s is taken over by React without drawing it again", async (path) => {
    const { before, complaints } = await takeOver(path);
    expect(complaints).toEqual([]);
    expect(before.textContent.trim()).not.toBe("");
    expect(container.querySelector("h1")).toBe(before);
  });

  it("needs no script to show the whole page", async () => {
    window.history.replaceState(null, "", "/");
    const html = await drawPage();
    expect(html).not.toMatch(/<script|<template/);
    PORTFOLIO.projects.forEach((project) => expect(html).toContain(project.title));
    expect(drawOpening()).toContain("site-intro");
  });

  it("is kept only for a visitor who would see the same page", () => {
    window.history.replaceState(null, "", "/projects");
    container.dataset.page = "/projects";
    expect(canKeepPage(container)).toBe(true);

    window.history.replaceState(null, "", "/projects?query=node");
    expect(canKeepPage(container)).toBe(false);

    window.history.replaceState(null, "", "/resume");
    expect(canKeepPage(container)).toBe(false);
    container.dataset.page = "/resume";
    expect(canKeepPage(container)).toBe(true);
    window.localStorage.setItem("practicefolio.resume-project-layout.v1", "tree");
    expect(canKeepPage(container)).toBe(false);

    window.history.replaceState(null, "", "/");
    container.dataset.page = "/";
    window.localStorage.setItem("portfolio-theme-settings", JSON.stringify({ schema: 5, mode: "light" }));
    expect(canKeepPage(container)).toBe(false);
    window.localStorage.setItem("portfolio-theme-settings", JSON.stringify({ schema: 5, mode: "dark", customized: true }));
    expect(canKeepPage(container)).toBe(false);
  });
});
