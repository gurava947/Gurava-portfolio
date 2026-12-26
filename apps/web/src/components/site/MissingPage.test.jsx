import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import site from "../../../../../packages/catalog/source/site.json";
import MissingPage from "./MissingPage";

const projects = [
  { id: "leap", title: "Leap Year", collectionLabel: "Python", route: "/projects/leap" },
  { id: "yoga", title: "Yoga", collectionLabel: "Static Web", route: "/projects/yoga" },
];

describe("MissingPage", () => {
  it("says what happened and gives two ways on", () => {
    const onNavigate = vi.fn((event) => event.preventDefault());
    render(<MissingPage site={site} title="Page not found" description="Nothing is here." onNavigate={onNavigate} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
    fireEvent.click(screen.getByRole("link", { name: "Browse all projects" }));
    expect(onNavigate).toHaveBeenLastCalledWith(expect.anything(), "/projects");
    expect(screen.getByRole("link", { name: "Go home" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("lets a lost visitor look for the project by name", () => {
    const onNavigate = vi.fn();
    render(<MissingPage site={site} title="Project not found" projects={projects} onNavigate={onNavigate} />);
    fireEvent.change(screen.getByRole("combobox", { name: site.catalog.searchLabel }), { target: { value: "yo" } });
    fireEvent.click(screen.getByRole("option", { name: /Yoga/ }));
    expect(onNavigate).toHaveBeenCalledWith(null, "/projects/yoga");
  });
});
