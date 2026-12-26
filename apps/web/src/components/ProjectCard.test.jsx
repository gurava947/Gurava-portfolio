import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProjectCard from "./ProjectCard";

const python = {
  id: "leap", title: "Leap Year", collection: "python", collectionLabel: "Python", category: "Python", language: "Python 3.10",
  practiceLabel: "Python exercise", previewType: "python", technologies: ["Python 3.10", "if / else"], description: "Checks a year.",
  cardCode: "year = 2024", cardOutput: "Leap", route: "/projects/leap",
};
const page = {
  id: "yoga", title: "Yoga", collection: "static", collectionLabel: "Static Web", category: "Wellness", language: "React",
  practiceLabel: "Practice 04", previewType: "react", technologies: ["React", "CSS"], description: "A yoga page.",
  thumbnail: "/yoga.webp", route: "/projects/yoga",
};

describe("ProjectCard", () => {
  it("says in plain words what opening a project gives, not how the site runs it", () => {
    const { container, rerender } = render(<ProjectCard project={python} />);
    expect(container).toHaveTextContent("Runs in your browser");
    rerender(<ProjectCard project={page} />);
    expect(container).toHaveTextContent("Live page");
    expect(container.textContent).not.toMatch(/Pyodide|Isolated|Live build|supplied/);
  });

  it("names a fact once: the shelf, then a category or a language only when it adds something", () => {
    const { container, rerender } = render(<ProjectCard project={python} />);
    expect(container.querySelectorAll(".lab-card-category")).toHaveLength(0);
    expect([...container.querySelectorAll(".lab-card-tech li")].map((item) => item.textContent)).toEqual(["if / else"]);
    rerender(<ProjectCard project={page} />);
    expect(container.querySelector(".lab-card-category")).toHaveTextContent("Wellness");
  });

  it("opens from anywhere on the card", () => {
    const onNavigate = vi.fn((event) => event.preventDefault());
    render(<ProjectCard project={page} onNavigate={onNavigate} />);
    const link = screen.getByRole("link", { name: "Yoga" });
    expect(link).toHaveClass("lab-card-link");
    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledWith(expect.anything(), "/projects/yoga");
  });
});
