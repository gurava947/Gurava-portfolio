import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import siteCopy from "../../catalog/source/site.json";
import { HomeAbout, HomeApps } from "./HomeIntro";

describe("home introduction", () => {
  it("links the live apps, and this site's row to its source", () => {
    render(<HomeApps copy={siteCopy.home.hero} />);
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "https://python-playground-chi.vercel.app/",
      "https://chat-main-final-app.vercel.app/",
      "https://github.com/gurava947/Gurava-portfolio",
    ]);
  });

  it("shows the current role, education and skills, and routes to the resume", () => {
    const onNavigate = vi.fn((event) => event.preventDefault());
    render(<HomeAbout copy={siteCopy.home.about} onNavigate={onNavigate} />);
    expect(screen.getByRole("heading", { name: "MERN Stack Developer Intern" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Bachelor of Computer Applications/ })).toBeInTheDocument();
    expect(screen.getByText("React.js")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /Read the full resume/ }));
    expect(onNavigate).toHaveBeenCalledWith(expect.anything(), "/resume");
  });
});
