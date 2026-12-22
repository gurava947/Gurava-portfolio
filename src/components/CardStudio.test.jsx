import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CardStudio from "./CardStudio";
import { DEFAULT_CARD_UI_SETTINGS } from "../hooks/useTheme";
import { DEFAULT_THREE_3D } from "../config/three3d";

// jsdom has no WebGL. Each canvas the studio puts on the page is counted here instead.
let stages = 0;
vi.mock("./Three3DStage", () => ({
  default: () => {
    stages += 1;
    return <div data-testid="stage" />;
  },
}));

const project = { id: "p1", title: "Responsive course sections", category: "responsive", stack: ["React"] };

function renderStudio(props = {}) {
  return render(
    <CardStudio
      settings={DEFAULT_CARD_UI_SETTINGS}
      onApply={vi.fn()}
      themeMode="dark"
      previewProject={project}
      previewProjects={[project]}
      three3dSettings={{ ...DEFAULT_THREE_3D, style: "sculpture" }}
      onThree3dApply={vi.fn()}
      {...props}
    />,
  );
}

const nav = () => within(screen.getByRole("navigation", { name: "Studio sections" }));
const pick = (name) => act(async () => { fireEvent.click(nav().getByRole("button", { name })); });

describe("CardStudio", () => {
  beforeEach(() => {
    stages = 0;
  });

  it("shows the one section that was picked", async () => {
    renderStudio();
    expect(screen.getByRole("heading", { name: "Card looks" })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Resume page" })).toBeNull();

    await pick("Resume page");
    expect(screen.getByRole("heading", { name: "Resume page" })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Card looks" })).toBeNull();
    expect(nav().getByRole("button", { name: "Resume page" })).toHaveAttribute("aria-current", "true");
    expect(nav().getByRole("button", { name: "Card looks" })).not.toHaveAttribute("aria-current");
  });

  it("keeps a draft while another section is open, and marks where it is", async () => {
    renderStudio();
    await pick("Loading signs");
    fireEvent.click(within(screen.getByRole("group", { name: "Loading indicator style" })).getByRole("button", { name: "Dots" }));
    await pick("Resume page");
    expect(nav().getByRole("button", { name: /^Loading.*not applied yet/ })).toBeInTheDocument();
    // The Apply button for it stays within reach.
    expect(screen.getByRole("button", { name: "Apply" })).toBeEnabled();

    await pick(/^Loading.*not applied yet/);
    expect(within(screen.getByRole("group", { name: "Loading indicator style" })).getByRole("button", { name: "Dots" }))
      .toHaveAttribute("aria-pressed", "true");
  });

  // On a phone the preview used to jump between the panel and the page for as long as the section was
  // on screen, because showing it moved the very edge that decided where it belonged.
  it("draws the 3D scene in one place and leaves it there", async () => {
    renderStudio();
    await pick("3D background");
    await waitFor(() => expect(screen.getAllByTestId("stage")).toHaveLength(1));
    expect(screen.getByTestId("stage").closest(".card-studio-rail")).not.toBeNull();
    window.dispatchEvent(new Event("scroll"));
    expect(screen.getAllByTestId("stage")).toHaveLength(1);

    await pick("Card looks");
    expect(screen.queryByTestId("stage")).toBeNull();
  });
});
