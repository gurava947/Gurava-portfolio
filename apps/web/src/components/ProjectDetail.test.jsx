import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import catalog from "../../public/data/catalog.json";
import leapYear from "../../public/data/projects/python-leap-year.json";
import yoga from "../../public/data/projects/yoga.json";
import site from "../../../../packages/catalog/source/site.json";
import ProjectDetail from "./ProjectDetail";

const read = (file) => file.project || file;
const inCatalog = (id) => catalog.projects.find((project) => project.id === id);

function open(detail, props = {}) {
  const project = inCatalog(detail.id);
  return render(
    <ProjectDetail
      project={project}
      detail={detail}
      devices={catalog.devices}
      copy={site.detail}
      loader={{}}
      onNavigate={() => {}}
      previousProject={inCatalog("book-store")}
      nextProject={inCatalog("articles")}
      {...props}
    />,
  );
}

describe("ProjectDetail", () => {
  beforeEach(() => {
    window.matchMedia = vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    window.innerWidth = 1440;
  });

  it("makes the running page the main thing, once, with its size to choose", () => {
    const { container } = open(read(yoga));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Yoga");
    // The still picture showed the same page a second time.
    expect(container.querySelector(".lab-detail-hero img")).toBeNull();
    const sizes = within(screen.getByRole("group", { name: "Screen size" }));
    expect(sizes.getByRole("button", { name: /Desktop/ })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(sizes.getByRole("button", { name: /Phone/ }));
    expect(screen.getByTitle("Yoga live preview").getAttribute("src")).toBe("/preview.html?id=yoga&device=small");
    expect(screen.getByRole("link", { name: "Open in a new tab" })).toHaveAttribute("href", "/preview.html?id=yoga&device=small");
  });

  it("starts at the size of the visitor's own phone", () => {
    window.innerWidth = 390;
    open(read(yoga));
    expect(within(screen.getByRole("group", { name: "Screen size" })).getByRole("button", { name: /Phone/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("puts the playground right under the title, before the tests and the text", () => {
    const { container } = open(read(leapYear));
    const order = [...container.querySelectorAll("main > section")].map((section) => section.id || section.className);
    expect(order[0]).toMatch(/lab-detail-hero/);
    expect(order[1]).toBe("workspace");
    expect(order[2]).toBe("tests");
    expect(order[3]).toBe("description");
  });

  it("says the facts and the tests without numbers they do not need", () => {
    const { container } = open(read(leapYear));
    const facts = [...container.querySelectorAll(".lab-facts > div")].map((fact) => fact.textContent);
    expect(facts).toContain("InputOne year");
    expect(container.querySelector(".lab-test-number")).toBeNull();
    expect(screen.getByRole("heading", { name: "2024 is a leap year" })).toBeInTheDocument();
  });

  it("lets the playground keep a theme of its own", () => {
    const onPlaygroundThemeChange = vi.fn();
    open(read(leapYear), { onPlaygroundThemeChange });
    fireEvent.click(within(screen.getByRole("group", { name: "Playground theme" })).getByRole("button", { name: "Always dark" }));
    expect(onPlaygroundThemeChange).toHaveBeenCalledWith("dark");
  });

  it("shows the shape of the page while it loads, and a way to try again when it fails", () => {
    const { rerender } = open(read(yoga), { detail: null, isLoading: true });
    expect(screen.getByRole("status")).toHaveTextContent("Loading project");
    const onRetry = vi.fn();
    rerender(<ProjectDetail project={inCatalog("yoga")} devices={catalog.devices} copy={site.detail} error="The project data did not arrive." onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("The project data did not arrive.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("leads to the project before and the one after", () => {
    open(read(yoga));
    const around = within(screen.getByRole("navigation", { name: "Projects before and after" }));
    expect(around.getByRole("link", { name: /Previous project/ })).toHaveAttribute("href", "/projects/book-store");
    expect(around.getByRole("link", { name: /Next project/ })).toHaveAttribute("href", "/projects/articles");
  });
});
