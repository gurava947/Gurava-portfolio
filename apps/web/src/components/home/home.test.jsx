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
import LibraryMap from "./LibraryMap";
import SectionHandle from "./SectionHandle";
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
    // The lights write each word as wide as its line, so a space after it would pull the two apart.
    expect([...document.querySelectorAll("[data-lights-line]")].map((line) => line.textContent)).toEqual(PORTFOLIO.hero.name);
  });

  it("shows the photo with the lights, and not when it is hidden", async () => {
    const page = (portrait) => (
      <ExperienceContext.Provider value={{ ...DEFAULT_EXPERIENCE, hero: "lights", portrait }}>
        <HomeHero copy={PORTFOLIO.hero} stack={PORTFOLIO.stack} projects={PORTFOLIO.projects} links={[]} counts={{ builds: 463 }} onNavigate={() => {}} />
      </ExperienceContext.Provider>
    );
    const { rerender } = render(page("dots"));
    expect(await screen.findByRole("img", { name: `Photo of ${RESUME_CONTENT.name}` })).toBeInTheDocument();
    rerender(page("off"));
    expect(screen.queryByRole("img", { name: /^Photo of/ })).not.toBeInTheDocument();
    expect(document.querySelector(".hero-portrait")).toBeNull();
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
  it("links every project to its source and its demo, where it has them", () => {
    render(<HomeProjects copy={PORTFOLIO} githubUrl="https://github.com/gurava947" />);
    PORTFOLIO.projects.forEach((project) => {
      const card = within(screen.getByRole("heading", { name: project.title, hidden: true }).closest(".ui-deck-words"));
      if (project.source) expect(card.getByRole("link", { name: /source code/, hidden: true })).toHaveAttribute("href", project.source);
      else expect(card.queryByRole("link", { name: /source code/, hidden: true })).toBeNull();
      if (project.live) expect(card.getByRole("link", { name: /live demo/, hidden: true })).toHaveAttribute("href", project.live);
      else expect(card.queryByRole("link", { name: /live demo/, hidden: true })).toBeNull();
    });
  });

  const withProjects = (changes) => (
    <ExperienceContext.Provider value={{ ...DEFAULT_EXPERIENCE, ...changes }}>
      <HomeProjects copy={PORTFOLIO} githubUrl="https://github.com/gurava947" />
    </ExperienceContext.Provider>
  );

  it("shows the cards that open, and turns them on a ring only when a visitor chose that and allows it", async () => {
    const { rerender } = render(withProjects({}));
    const isDeck = () => Boolean(document.querySelector(".ui-deck")) && !document.querySelector(".ui-ring");
    expect(isDeck()).toBe(true);
    rerender(withProjects({ projects: "round" }));
    await waitFor(() => expect(document.querySelector(".ui-ring")).not.toBeNull());
    [{ off: ["three-d"] }, { off: ["sticky"] }, { motion: "off" }].forEach((changes) => {
      rerender(withProjects({ projects: "round", ...changes }));
      expect(isDeck()).toBe(true);
    });
  });

  it("can show the same projects as a stack instead", () => {
    render(
      <ExperienceContext.Provider value={{ ...DEFAULT_EXPERIENCE, projects: "stack" }}>
        <HomeProjects copy={PORTFOLIO} githubUrl="https://github.com/gurava947" />
      </ExperienceContext.Provider>
    );
    expect(document.querySelector(".ui-deck")).toBeNull();
    PORTFOLIO.projects.forEach((project) => {
      const card = within(screen.getByRole("heading", { name: project.title }).closest("article"));
      expect(card.queryAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([project.live, project.source].filter(Boolean));
    });
  });

  it("explains the right project when several have no public source", async () => {
    const projects = PORTFOLIO.projects.map((project) => ({ ...project, source: undefined }));
    render(<HomeProjects copy={{ ...PORTFOLIO, projects }} githubUrl="https://github.com/gurava947" />);
    fireEvent.click(screen.getByRole("button", { name: `How it works: ${projects[1].title}`, hidden: true }));
    await waitFor(() => expect(document.querySelector("dialog")).toHaveTextContent(projects[1].flow[0].note));
  });
});

describe("How a project works", () => {
  it("opens with the first step and explains the one that is picked", async () => {
    render(<HomeProjects copy={PORTFOLIO} githubUrl="https://github.com/gurava947" />);
    expect(document.querySelector("dialog")).toBeNull();
    const [project] = PORTFOLIO.projects;
    fireEvent.click(screen.getByRole("button", { name: `How it works: ${project.title}` }));
    await waitFor(() => expect(document.querySelector("dialog")).not.toBeNull());

    const steps = within(document.querySelector("dialog ol")).getAllByRole("button", { hidden: true });
    expect(steps[0]).toHaveAttribute("aria-current", "step");
    fireEvent.click(steps[2]);
    expect(steps[2]).toHaveAttribute("aria-current", "step");
    expect(steps[0]).not.toHaveAttribute("aria-current");
    expect(steps[2]).toHaveTextContent(project.flow[2].note);
    // A phone has no room for these on the card itself.
    project.points.forEach((point) => expect(document.querySelector("dialog")).toHaveTextContent(point));
  });

  it("goes on to the next project in the same window, from its first step", async () => {
    render(<HomeProjects copy={PORTFOLIO} githubUrl="https://github.com/gurava947" />);
    const [first, second] = PORTFOLIO.projects;
    fireEvent.click(screen.getByRole("button", { name: `How it works: ${first.title}` }));
    await waitFor(() => expect(document.querySelector("dialog")).not.toBeNull());
    const opened = document.querySelector("dialog");
    fireEvent.click(within(opened).getAllByRole("button", { hidden: true }).find((node) => node.getAttribute("aria-label") === `Next: ${second.title}`));
    expect(document.querySelector("dialog")).toBe(opened);
    expect(opened).toHaveTextContent(second.flow[0].note);
    expect(within(opened).getByText(second.flow[0].name).closest("button")).toHaveAttribute("aria-current", "step");
  });
});

describe("HomeSkills", () => {
  it("puts every skill on the globe once, and a tapped skill lights up its group", () => {
    render(<HomeSkills copy={PORTFOLIO} />);
    const words = [...document.querySelectorAll(".skill-globe span")];
    expect(words.map((word) => word.textContent).sort()).toEqual([...RESUME_CONTENT.skills].sort());

    fireEvent.click(words.find((word) => word.textContent === "Docker"));
    expect(screen.getByRole("heading", { name: "Tools and delivery" }).closest(".folio-skill")).toHaveClass("is-active");
  });
});

describe("HomeAchievements", () => {
  it("shows each recorded score and opens its certificate", () => {
    const onNavigate = vi.fn((event) => event.preventDefault());
    render(<HomeAchievements copy={PORTFOLIO} certificates={certificates} onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("link", { name: /206 out of 210\s*Programming Foundations with Python/ }));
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

describe("SectionHandle", () => {
  it("links to each section and marks the one being read", () => {
    let report;
    const observed = [];
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback) { report = callback; }
      observe(node) { observed.push(node.id); }
      disconnect() {}
    });
    render(<><section id="about" /><section id="contact" /><SectionHandle sections={[{ id: "about", label: "About" }, { id: "contact", label: "Contact" }]} /></>);
    expect(observed).toEqual(["about", "contact"]);
    const contact = screen.getByRole("link", { name: "Contact" });
    expect(contact).toHaveAttribute("href", "#contact");
    expect(contact).not.toHaveAttribute("aria-current");
    act(() => report([{ isIntersecting: true, target: document.getElementById("contact") }]));
    expect(contact).toHaveAttribute("aria-current", "location");
    expect(screen.getByRole("link", { name: "About" })).not.toHaveAttribute("aria-current");
  });

  it("only names sections the home page has", () => {
    const sources = import.meta.glob("./Home*.jsx", { query: "?raw", import: "default", eager: true });
    const all = Object.values(sources).join("\n");
    PORTFOLIO.sections.forEach(({ id }) => expect(all, id).toMatch(new RegExp(`id="${id}"`)));
  });
});

describe("LibraryMap", () => {
  it("says which shelf is open and opens another one", () => {
    const onChoose = vi.fn();
    const collections = [{ id: "python", label: "Python", count: 400 }, { id: "static", label: "Static", count: 20 }];
    render(<LibraryMap copy={PORTFOLIO.library} collections={collections} chosen="python" onChoose={onChoose} />);
    expect(screen.getByRole("button", { name: "400 Python" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "20 Static" }));
    expect(onChoose).toHaveBeenCalledWith("static");
  });
});
