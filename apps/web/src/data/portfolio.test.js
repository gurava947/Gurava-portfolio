import { describe, expect, it } from "vitest";
import { PORTFOLIO } from "./portfolio";
import { RESUME_CONTENT } from "./resume";

const titles = PORTFOLIO.projects.map(({ title }) => title);

describe("the projects on the home page", () => {
  it("shows only what a visitor can open: a live app, or this website", () => {
    PORTFOLIO.projects.forEach((project) => {
      expect(project.live || project.status, project.title).toMatch(/^https:\/\/|^This website$/);
      expect(project.flow, project.title).toHaveLength(4);
    });
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("names only projects that are in the list", () => {
    PORTFOLIO.stack.forEach(({ project }) => expect(titles).toContain(project));
    Object.values(PORTFOLIO.skillEvidence).flat().forEach((project) => expect(titles).toContain(project));
  });

  it("gives the resume the same live addresses", () => {
    const address = (url) => url.replace(/\/$/, "");
    const inResume = RESUME_CONTENT.projects.flatMap(({ links }) => links).filter(({ label }) => label === "Live demo").map(({ url }) => address(url));
    PORTFOLIO.projects.filter(({ live }) => live).forEach(({ live }) => expect(inResume).toContain(address(live)));
  });

  // Both were taken down: the app moved to another address and the repositories are no longer public.
  it("does not link to pages that are gone", () => {
    expect(JSON.stringify([PORTFOLIO, RESUME_CONTENT])).not.toMatch(/chat-main-final-app|ChatMainFinalApp|Certificate-Editor-Demo/);
  });
});
