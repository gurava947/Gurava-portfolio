import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import GlassFolderCard from "./GlassFolderCard";

const catalog = JSON.parse(readFileSync("public/data/catalog.json", "utf8"));
const site = JSON.parse(readFileSync("../../packages/catalog/source/site.json", "utf8"));

const collection = {
  id: "python",
  label: "Python",
  count: 389,
  description: "Python practice builds.",
};

describe("GlassFolderCard", () => {
  it("uses the applied shelf motion preset and timing", () => {
    render(
      <GlassFolderCard
        collection={collection}
        motion={{ preset: "depth", intensity: "strong", duration: 460, delay: 80 }}
      />,
    );

    const card = screen.getByRole("link", { name: /Python/ });
    expect(card).toHaveAttribute("data-shelf-motion", "depth");
    expect(card.style.getPropertyValue("--shelf-motion-duration")).toBe("460ms");
    expect(card.style.getPropertyValue("--shelf-motion-shift")).toBe("24px");
  });

  it.each(catalog.collections)("says only the name, the count, one short description and the link ($label)", (shelf) => {
    const { container } = render(<GlassFolderCard collection={shelf} copy={site.home.collections} />);

    const words = container.querySelector(".collection-folder-copy").textContent;
    expect(words).toBe(`${shelf.description}Browse the shelf →`);
    expect(screen.getByRole("heading", { name: shelf.label })).toBeInTheDocument();
    expect(screen.getByText(`${shelf.count} builds`)).toBeInTheDocument();
  });

  it("never cuts the description short, as it is the only text on the card", () => {
    const css = readFileSync("src/components/ui/GlassFolderCard.css", "utf8");
    const rules = [...css.matchAll(/\.collection-folder-copy p \{([^}]*)\}/g)].map(([, body]) => body).join("");
    expect(rules).toContain("line-height");
    expect(rules).not.toMatch(/line-clamp|overflow: hidden/);
  });
});
