import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import certificates from "../../../catalog/source/certificates.json";
import { PORTFOLIO } from "../../data/portfolio";
import { RESUME_CONTENT } from "../../data/resume";
import HeroStack from "./HeroStack";
import HomeAchievements from "./HomeAchievements";
import HomeContact from "./HomeContact";
import HomeProjects from "./HomeProjects";

const titles = PORTFOLIO.projects.map((project) => project.title);

describe("portfolio data", () => {
  it("only cites projects that are on the page", () => {
    PORTFOLIO.stack.forEach((layer) => expect(titles).toContain(layer.project));
    PORTFOLIO.skillGroups.forEach((group) => {
      expect(PORTFOLIO.skillEvidence[group.label]?.length).toBeGreaterThan(0);
      PORTFOLIO.skillEvidence[group.label].forEach((project) => expect(titles).toContain(project));
    });
  });

  it("groups every resume skill exactly once", () => {
    expect(PORTFOLIO.skillGroups.flatMap((group) => group.skills).sort()).toEqual([...RESUME_CONTENT.skills].sort());
  });
});

describe("HeroStack", () => {
  it("explains the layer a visitor picks", () => {
    render(<HeroStack layers={PORTFOLIO.stack} />);
    const data = screen.getByRole("button", { name: /^Data/ });
    expect(data).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(data);
    expect(data).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/Row Level Security/)).toBeInTheDocument();
  });
});

describe("HomeProjects", () => {
  it("links every project to its source, and to a demo when there is one", () => {
    render(<HomeProjects copy={PORTFOLIO} githubUrl="https://github.com/gurava947" />);
    PORTFOLIO.projects.forEach((project) => {
      const card = within(screen.getByRole("heading", { name: project.title }).closest("article"));
      expect(card.getByRole("link", { name: /source code/ })).toHaveAttribute("href", project.source);
      if (project.live) expect(card.getByRole("link", { name: /live demo/ })).toHaveAttribute("href", project.live);
      else expect(card.queryByRole("link", { name: /live demo/ })).toBeNull();
    });
  });
});

describe("HomeAchievements", () => {
  it("shows each recorded score and opens its certificate", () => {
    const onNavigate = vi.fn((event) => event.preventDefault());
    render(<HomeAchievements copy={PORTFOLIO} certificates={certificates} onNavigate={onNavigate} />);
    expect(screen.getByText("206 out of 210")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /Programming Foundations with Python/ }));
    expect(onNavigate).toHaveBeenCalledWith(expect.anything(), "/certificates/programming-foundations-with-python");
  });
});

describe("HomeContact", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("copies the email address, and says so when it cannot", async () => {
    const writeText = vi.fn().mockResolvedValueOnce().mockRejectedValueOnce(new Error("denied"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<HomeContact copy={PORTFOLIO.contact} email="me@example.com" links={[]} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(PORTFOLIO.contact.copied));
    expect(writeText).toHaveBeenCalledWith("me@example.com");
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(PORTFOLIO.contact.copyFailed));
  });
});
