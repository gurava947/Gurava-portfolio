import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { SITE_SETTINGS, resolveSettings, withChanges } from "../../config/design";
import { SETTINGS_SECTIONS } from "../../config/settingsCatalog";
import SettingsPreview from "./SettingsPreview";

vi.mock("../Three3DStage", () => ({ default: ({ settings, form }) => <p>Scene {settings.style}, {form}</p> }));

const project = { id: "one", slug: "one", title: "Tip calculator", collection: "static", collectionLabel: "Static pages", technologies: ["HTML"], thumbnail: "/one.webp" };
const certificate = { id: "python", courseTitle: "Python course", topics: [], image: "/python.webp" };
const show = (section, changes = {}) => {
  const { settings } = resolveSettings(withChanges(SITE_SETTINGS, changes));
  return render(
    <SettingsPreview
      section={section}
      settings={settings}
      palette={settings}
      projects={[project]}
      previewProjects={[project]}
      collections={[{ id: "static", label: "Static pages", count: 1 }]}
      certificates={[certificate]}
    />,
  );
};

it.each(SETTINGS_SECTIONS.map(({ id }) => id))("has a sample for %s", (section) => {
  show(section);
  expect(screen.getByRole("complementary", { name: "Preview" })).not.toBeEmptyDOMElement();
});

it("draws the scene that is chosen, and says so when there is none", async () => {
  const { unmount } = show("light", { three3d: { style: "sculpture" }, experience: { form: "net" } });
  expect(await screen.findByText("Scene sculpture, net")).toBeInTheDocument();
  unmount();
  show("light", { three3d: { style: "off" } });
  expect(screen.getByText(/scene is off/)).toBeInTheDocument();
});

it("shows real cards with the chosen layout", () => {
  const { container } = show("cards", { cardUI: { cardLayout: "poster" } });
  expect(container.querySelector(".lab-project-card")).toHaveAttribute("data-card-layout", "poster");
  expect(screen.getByText("Tip calculator")).toBeInTheDocument();
});

it("draws the resume with the chosen sections", () => {
  const { container } = show("resume", { resume: { layout: "tree", surface: "contrast" } });
  expect(container.querySelector(".settings-resume.is-contrast .is-line")).toBeInTheDocument();
});

it("plays the movement again on request", () => {
  const { container } = show("motion");
  const first = container.querySelector(".settings-moves");
  fireEvent.click(screen.getByRole("button", { name: "Play again" }));
  expect(container.querySelector(".settings-moves")).not.toBe(first);
});
