import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import PageHead from "./PageHead";

describe("PageHead", () => {
  it("is one heading, a sentence and a way back", () => {
    const onNavigate = vi.fn((event) => event.preventDefault());
    render(<PageHead title="Projects" accent="in practice." lead="All of them." back={{ href: "/", label: "Back to home" }} onNavigate={onNavigate} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Projects in practice.");
    expect(screen.getByText("All of them.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Back to home" }));
    expect(onNavigate).toHaveBeenCalledWith(expect.anything(), "/");
  });

  it("puts what a page adds inside the head, after the sentence", () => {
    const { container } = render(<PageHead title="404" aside={<b>aside</b>}><button type="button">Go</button></PageHead>);
    expect(container.querySelector(".page-head-grid")).toContainElement(screen.getByText("aside"));
    expect(container.querySelector(".page-head")).toContainElement(screen.getByRole("button", { name: "Go" }));
  });
});
