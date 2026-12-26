import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import catalog from "../../../public/data/catalog.json";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

const { site, collections, counts } = catalog;
const profile = site.profile.defaultValues;
const header = (props) => (
  <SiteHeader active="projects" site={site} profile={profile} collections={collections} counts={counts} mode="dark" onMode={() => {}} onNavigate={() => {}} {...props} />
);
const settle = () => act(async () => { await new Promise((resolve) => { setTimeout(resolve, 60); }); });

beforeEach(() => {
  window.sessionStorage.clear();
  HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

describe("SiteHeader", () => {
  it("marks the page that is open", () => {
    render(header());
    const links = within(screen.getByRole("navigation", { name: "Main" })).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["/projects", "/certificates", "/resume", "/settings"]);
    expect(links.filter((link) => link.getAttribute("aria-current") === "page")).toEqual([links[0]]);
  });

  it("starts with a link that takes a keyboard past the menu to the page", () => {
    const { container } = render(<>{header()}<main id="main">The page</main></>);
    const skip = screen.getByRole("link", { name: "Skip to content" });
    expect(container.querySelector("a, button")).toBe(skip);
    fireEvent.click(skip);
    expect(screen.getByRole("main")).toHaveFocus();
    expect(window.location.hash).toBe("");
  });

  it("opens a page with its keyboard shortcut, but not while someone is typing", () => {
    const onNavigate = vi.fn();
    render(<>{header({ onNavigate })}<input aria-label="Search" /></>);
    fireEvent.keyDown(document.body, { code: "KeyR", altKey: true, shiftKey: true });
    expect(onNavigate).toHaveBeenLastCalledWith(null, "/resume");
    fireEvent.keyDown(screen.getByLabelText("Search"), { code: "KeyP", altKey: true, shiftKey: true });
    fireEvent.keyDown(document.body, { code: "KeyP" });
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("switches the theme and says what the next press does", async () => {
    const onMode = vi.fn();
    render(header({ onMode }));
    fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));
    // The switch itself comes first. The page is repainted after that frame.
    expect(onMode).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeInTheDocument();
    await settle();
    expect(onMode.mock.calls).toEqual([["light"]]);
  });

  it("shows the profile with counted numbers, saves an edit and closes on Escape", async () => {
    render(header());
    const button = screen.getByRole("button", { name: "Open profile" });
    fireEvent.click(button);
    const card = await screen.findByRole("dialog", { name: profile.name });
    expect(within(card).getByText(String(counts.projects))).toBeInTheDocument();

    fireEvent.click(within(card).getByRole("button", { name: "Edit" }));
    expect(within(card).getByText(/only in this browser/)).toBeInTheDocument();
    fireEvent.change(within(card).getByLabelText("GitHub URL"), { target: { value: "not a url at all" } });
    fireEvent.click(within(card).getByRole("button", { name: "Save" }));
    expect(within(card).getByLabelText("GitHub URL")).toHaveAttribute("aria-invalid", "true");
    fireEvent.change(within(card).getByLabelText("GitHub URL"), { target: { value: "https://github.com/someone" } });
    fireEvent.click(within(card).getByRole("button", { name: "Save" }));
    expect(within(card).getByRole("link", { name: "github.com/someone" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it("lists every page and the three shelves with their real counts in the phone menu", async () => {
    const onNavigate = vi.fn((event) => event.preventDefault());
    render(header({ onNavigate }));
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const menu = await screen.findByRole("dialog", { name: "Menu", hidden: true });
    await settle();
    collections.forEach((shelf) => {
      expect(within(menu).getByRole("link", { name: `${shelf.label} ${shelf.count}` })).toHaveAttribute("href", `/projects?collection=${shelf.id}`);
    });
    fireEvent.click(within(menu).getByRole("link", { name: /^Resume/ }));
    expect(onNavigate).toHaveBeenCalledWith(expect.anything(), "/resume");
    expect(menu).not.toHaveAttribute("open");
  });
});

describe("SiteFooter", () => {
  it("links every page and opens a window for each way to get in touch", async () => {
    render(<SiteFooter site={site} onNavigate={() => {}} />);
    const pages = within(screen.getByRole("navigation", { name: "All pages" })).getAllByRole("link");
    expect(pages.map((link) => link.getAttribute("href"))).toEqual(["/", "/projects", "/certificates", "/resume", "/settings"]);
    fireEvent.click(screen.getByRole("button", { name: "Email" }));
    const contact = await screen.findByRole("dialog", { name: "Email" });
    expect(within(contact).getByRole("link", { name: "Send email" })).toHaveAttribute("href", `mailto:${profile.email}`);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
