import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import certificates from "@portfolio/catalog/source/certificates.json";
import { PORTFOLIO } from "../../data/portfolio";
import { DEFAULT_EXPERIENCE } from "../../config/experience";
import { RESUME_CONTENT } from "../../data/resume";
import { ExperienceContext } from "../../hooks/useAnimation";
import { FORM_IDS } from "../../three/forms";
import HeroFlow from "./HeroFlow";
import HeroStack from "./HeroStack";
import HomeAchievements from "./HomeAchievements";
import HomeContact from "./HomeContact";
import HomeHero from "./HomeHero";
import HomeLayers from "./HomeLayers";
import HomeProjects from "./HomeProjects";
import HomeSkills from "./HomeSkills";
import ToastHost from "@portfolio/ui/ToastHost";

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

const withHero = (hero, children) => (
  <ExperienceContext.Provider value={{ ...DEFAULT_EXPERIENCE, hero, motion: "off" }}>{children}</ExperienceContext.Provider>
);

describe("HomeHero", () => {
  const hero = (counts) => withHero("orb", (
    <HomeHero copy={PORTFOLIO.hero} stack={PORTFOLIO.stack} projects={PORTFOLIO.projects} links={[]} counts={counts} onNavigate={() => {}} />
  ));

  it("leads with the name and the numbers it was given", () => {
    render(hero({ builds: 463, live: 3, certificates: 8 }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(PORTFOLIO.hero.name.join(" "));
    expect([...document.querySelectorAll(".hero-stats dd .visually-hidden")].map((number) => number.textContent)).toEqual(["463", "3", "8"]);
  });

  it("prints the name for everyone, whether or not the lights ever write it", () => {
    render(withHero("lights", (
      <HomeHero copy={PORTFOLIO.hero} stack={PORTFOLIO.stack} projects={PORTFOLIO.projects} links={[]} counts={{ builds: 463 }} onNavigate={() => {}} />
    )));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(PORTFOLIO.hero.name.join(" "));
    expect(screen.getByText(/^463 lights/)).toBeInTheDocument();
    expect(document.querySelectorAll("[data-lights-line]")).toHaveLength(PORTFOLIO.hero.name.length);
  });

  it("leaves out a number that is not known yet", () => {
    render(hero({ builds: 0, live: 3, certificates: 8 }));
    expect(document.querySelectorAll(".hero-stats dd")).toHaveLength(2);
  });
});

describe("HeroFlow", () => {
  it("lights the path up to the step a visitor picks, and starts again for another app", () => {
    const projects = PORTFOLIO.projects.filter((project) => project.live);
    render(<HeroFlow projects={projects} title="Choose an app" />);
    projects.forEach((project) => expect(project.flow).toHaveLength(4));
    fireEvent.click(screen.getByRole("button", { name: projects[0].flow[2].name }));
    expect(document.querySelectorAll(".hero-flow-map g.is-lit")).toHaveLength(2);
    expect(document.querySelector(".hero-flow-notes .is-active")).toHaveTextContent(projects[0].flow[2].note);

    fireEvent.click(screen.getByRole("button", { name: projects[1].short }));
    expect(screen.getByRole("button", { name: projects[1].flow[0].name })).toHaveAttribute("aria-current", "step");
    expect(document.querySelectorAll(".hero-flow-map g.is-lit")).toHaveLength(0);
  });
});

describe("HomeLayers", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("makes the layer in the middle of the screen the active one", () => {
    let report;
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback, options) {
        if (options.rootMargin.startsWith("-50%")) report = callback;
      }
      observe() {}
      disconnect() {}
    });
    render(withHero("orb", <HomeLayers copy={PORTFOLIO} />));
    PORTFOLIO.stack.forEach((layer) => expect(FORM_IDS).toContain(layer.form));
    act(() => report([{ isIntersecting: true, target: document.querySelector('[data-index="3"]') }]));
    expect(document.querySelector(".layer-tour-cards .is-active")).toHaveTextContent(PORTFOLIO.stack[3].label);
    expect(document.querySelectorAll(".layer-tour-cards .is-past")).toHaveLength(3);
  });

  it("stays away when the hero already shows the layers", () => {
    render(withHero("stack", <HomeLayers copy={PORTFOLIO} />));
    expect(document.getElementById("stack")).toBeNull();
  });
});

describe("HeroStack", () => {
  it("explains the layer a visitor picks", () => {
    render(<HeroStack layers={PORTFOLIO.stack} />);
    const data = screen.getByRole("button", { name: /^Data/ });
    expect(data).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(data);
    expect(data).toHaveAttribute("aria-pressed", "true");
    const shown = document.querySelectorAll(".hero-stack-detail.is-active");
    expect(shown).toHaveLength(1);
    expect(shown[0]).toHaveTextContent(/Row Level Security/);
    // Said aloud only because the visitor asked: the automatic steps stay silent.
    expect(document.querySelector("[aria-live]")).toHaveTextContent(/^Data\./);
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

describe("How a project works", () => {
  it("opens with the first step and explains the one that is picked", () => {
    render(<HomeProjects copy={PORTFOLIO} githubUrl="https://github.com/gurava947" />);
    expect(document.querySelector("dialog")).toBeNull();
    const [project] = PORTFOLIO.projects;
    fireEvent.click(screen.getByRole("button", { name: `How it works: ${project.title}` }));

    const steps = within(document.querySelector("dialog")).getAllByRole("button", { hidden: true }).slice(0, project.flow.length);
    expect(steps[0]).toHaveAttribute("aria-current", "step");
    fireEvent.click(steps[2]);
    expect(steps[2]).toHaveAttribute("aria-current", "step");
    expect(steps[0]).not.toHaveAttribute("aria-current");
    expect(steps[2]).toHaveTextContent(project.flow[2].note);
  });
});

describe("HomeSkills", () => {
  it("puts every skill on the globe once, and a tapped skill lights up its group", () => {
    render(<HomeSkills copy={PORTFOLIO} />);
    const words = [...document.querySelectorAll(".skill-globe span")];
    expect(words.map((word) => word.textContent).sort()).toEqual([...RESUME_CONTENT.skills].sort());

    fireEvent.click(words.find((word) => word.textContent === "Docker"));
    expect(screen.getByRole("heading", { name: "Tools and delivery" }).closest("article")).toHaveClass("is-active");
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
    render(<><HomeContact copy={PORTFOLIO.contact} email="me@example.com" links={[]} /><ToastHost /></>);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(PORTFOLIO.contact.copied));
    expect(writeText).toHaveBeenCalledWith("me@example.com");
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(PORTFOLIO.contact.copyFailed));
  });
});

describe("the plainer glass of a device that runs short of time", () => {
  it("leaves the game box see-through, because the lights behind it write the name", () => {
    const css = readFileSync("src/styles/home.css", "utf8");
    const [selector] = css.match(/:root\[data-glass="flat"\] \.folio-glass[^{]*/);
    document.documentElement.dataset.glass = "flat";
    document.body.innerHTML = '<div class="game-field folio-glass"></div><div class="folio-glass"></div>';
    const [game, card] = document.body.children;
    expect([game.matches(selector), card.matches(selector)]).toEqual([false, true]);
    delete document.documentElement.dataset.glass;
    document.body.innerHTML = "";
  });
});
