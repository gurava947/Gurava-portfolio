import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readPicked } from "../lights/picked";
import site from "../../../../packages/catalog/source/site.json";
import ProjectsCatalog from "./ProjectsCatalog";

const make = (id, collection, title, category, technologies) => ({
  id,
  collection,
  title,
  category,
  technologies,
  collectionLabel: { python: "Python", responsive: "Responsive Web", static: "Static Web" }[collection],
  description: `${title} description`,
  practiceLabel: "Practice",
  language: collection === "python" ? "Python 3.10" : "React",
  previewType: collection === "python" ? "python" : "react",
  route: `/projects/${id}`,
  sortOrder: Number(id.replace(/\D/g, "")),
});

const projects = [
  make("p1", "python", "Leap Year", "Python", ["Python 3.10", "if / else"]),
  make("p2", "python", "Year of the Leap", "Python", ["Python 3.10"]),
  make("p3", "static", "Yoga", "Wellness", ["React", "CSS"]),
  make("p4", "responsive", "VR Website Kit", "Responsive Design", ["React", "Bootstrap"]),
];

const catalog = {
  projects,
  collections: [
    { id: "python", label: "Python", count: 2, description: "Programs" },
    { id: "responsive", label: "Responsive Web", count: 1, description: "Pages" },
    { id: "static", label: "Static Web", count: 1, description: "Pages" },
  ],
  categories: [{ label: "Python", count: 2 }, { label: "Responsive Design", count: 1 }, { label: "Wellness", count: 1 }],
  technologies: [{ label: "Python 3.10", count: 2 }, { label: "React", count: 2 }, { label: "Bootstrap", count: 1 }, { label: "CSS", count: 1 }, { label: "if / else", count: 1 }],
};

function open(search = "") {
  window.history.replaceState({}, "", `/projects${search}`);
  const onNavigate = vi.fn();
  const view = render(<ProjectsCatalog catalog={catalog} copy={site.catalog} routeSearch={search} onNavigate={onNavigate} cardUI={{ cardLayout: "grid" }} />);
  return { onNavigate, ...view };
}

const titles = () => screen.queryAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
const search = () => screen.getByRole("combobox", { name: site.catalog.searchLabel });

describe("ProjectsCatalog", () => {
  beforeEach(() => {
    document.documentElement.dataset.anim = "";
    HTMLDialogElement.prototype.showModal = function showModal() { this.open = true; };
    HTMLDialogElement.prototype.close = function close() {
      this.open = false;
      this.dispatchEvent(new Event("close"));
    };
  });
  afterEach(() => {
    delete document.documentElement.dataset.anim;
    window.history.replaceState({}, "", "/");
  });

  it("shows everything first, with the real counts on the shelves", () => {
    open();
    expect(titles()).toEqual(["Leap Year", "Year of the Leap", "Yoga", "VR Website Kit"]);
    const shelves = within(screen.getByRole("group", { name: site.catalog.collectionLabel }));
    expect(shelves.getAllByRole("button").map((button) => button.textContent)).toEqual(["All4", "Python2", "Responsive1", "Static1"]);
    expect(readPicked()).toBeNull();
  });

  it("offers matching titles while typing, those that start with the text first, and opens the one taken", () => {
    const { onNavigate } = open();
    fireEvent.change(search(), { target: { value: "year" } });
    const offers = screen.getAllByRole("option");
    expect(offers.map((offer) => offer.firstChild.textContent)).toEqual(["Year of the Leap", "Leap Year"]);
    fireEvent.click(offers[1]);
    expect(onNavigate).toHaveBeenCalledWith(null, "/projects/p1");
  });

  it("filters while typing, keeps the search in the address and tells the lights", async () => {
    open();
    fireEvent.change(search(), { target: { value: "yoga" } });
    await waitFor(() => expect(titles()).toEqual(["Yoga"]));
    expect(window.location.search).toBe("?q=yoga");
    expect([...readPicked()]).toEqual(["p3"]);
    expect(screen.getByRole("status")).toHaveTextContent("1 project");
  });

  it("chooses a shelf, and hides the shelf cards once a search narrows the list", async () => {
    open();
    expect(screen.getByRole("region", { name: "Project collections" })).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole("group", { name: site.catalog.collectionLabel })).getByRole("button", { name: /Static/ }));
    await waitFor(() => expect(titles()).toEqual(["Yoga"]));
    expect(window.location.search).toBe("?collection=static");
    expect(screen.getByRole("region", { name: "Project collections" })).toBeInTheDocument();
    fireEvent.change(search(), { target: { value: "y" } });
    expect(screen.queryByRole("region", { name: "Project collections" })).not.toBeInTheDocument();
  });

  it("keeps the other filters in one sheet, with counts for what is on the list", async () => {
    open("?collection=static");
    fireEvent.click(screen.getByRole("button", { name: /Filters/ }));
    const sheet = within(await screen.findByRole("dialog", { hidden: true }));
    const technology = within(sheet.getByRole("group", { name: site.catalog.technologyLabel, hidden: true }));
    // Nothing on this shelf uses Bootstrap or Python, so neither is offered.
    expect(technology.getAllByRole("button", { hidden: true }).map((button) => button.textContent)).toEqual(["All", "CSS1", "React1"]);
    fireEvent.click(technology.getByRole("button", { name: /CSS/, hidden: true }));
    await waitFor(() => expect(window.location.search).toBe("?collection=static&tech=CSS"));
    fireEvent.click(sheet.getByRole("button", { name: "Show 1 project", hidden: true }));
    await waitFor(() => expect(screen.queryByRole("dialog", { hidden: true })).not.toBeInTheDocument());
  });

  it("shows what is active as chips that can be taken off", async () => {
    open("?category=Wellness&tech=CSS&sort=titleDesc");
    expect(titles()).toEqual(["Yoga"]);
    expect(screen.getByRole("button", { name: /Filters/ })).toHaveTextContent("3");
    fireEvent.click(screen.getByRole("button", { name: "Remove Wellness" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove CSS" }));
    await waitFor(() => expect(titles()).toEqual(["Yoga", "Year of the Leap", "VR Website Kit", "Leap Year"]));
    expect(window.location.search).toBe("?sort=titleDesc");
  });

  it("says when nothing fits and offers one way back", async () => {
    open("?q=zzz");
    expect(screen.getByText(site.catalog.emptyTitle)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: site.catalog.clear }).at(-1));
    await waitFor(() => expect(titles()).toHaveLength(4));
    expect(window.location.search).toBe("");
  });
});
