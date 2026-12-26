import { act, fireEvent, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { DESIGN_WORLDS } from "../../config/designWorlds";
import { PALETTES } from "../../config/experience";
import siteDesign from "../../data/design.json";
import { DESIGN_GROUPS, SITE_SETTINGS, THEME_STORAGE_KEY, completeDesign, pickDesign, useTheme } from "../../hooks/useTheme";
import { decodeDesign, designFromParam, designToParam, encodeDesign } from "../../utils/designCode";
import ToastHost from "@portfolio/ui/ToastHost";
import ExperienceStudio from "./ExperienceStudio";

const root = document.documentElement;
const STARTING = PALETTES[siteDesign.experience.palette].dark;
const stored = () => JSON.parse(window.localStorage.getItem(THEME_STORAGE_KEY));

function Studio({ sharedDesign }) {
  const theme = useTheme();
  return (
    <>
      <ExperienceStudio
        settings={theme.settings}
        onExperience={theme.updateExperienceSettings}
        onThree3d={theme.updateThree3dSettings}
        onLook={theme.updateSiteLookSettings}
        onSettings={theme.updateSettings}
        onApply={theme.applyDesign}
        onReset={theme.resetDesign}
        sharedDesign={sharedDesign}
      />
      <ToastHost />
    </>
  );
}

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("which design a visitor sees", () => {
  it("starts from design.json and keeps following it until they choose something", () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.settings.three3d.style).toBe(siteDesign.three3d.style);
    expect(stored().customized).toBe(false);

    // Saved by an earlier visit, before design.json changed.
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ ...stored(), three3d: { style: "vortex" } }));
    expect(renderHook(() => useTheme()).result.current.settings.three3d.style).toBe(siteDesign.three3d.style);
  });

  it("keeps their own choices, and theme alone does not count as one", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.updateSettings({ mode: "light" }));
    expect(stored().customized).toBe(false);

    act(() => result.current.updateThree3dSettings({ style: "off" }));
    const again = renderHook(() => useTheme()).result.current.settings;
    expect([again.mode, again.three3d.style]).toEqual(["light", "off"]);
  });

  it("brings choices over from settings saved before this version", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ schema: 3, mode: "dark", look: { background: "aurora" }, three3d: { style: "off" } }));
    const { settings } = renderHook(() => useTheme()).result.current;
    expect(settings.look.background).toBe("aurora");
    expect(settings.three3d.style).toBe(siteDesign.three3d.style);
  });
});

describe("the design visitors start with", () => {
  it("replaces one tried out on the preview, and keeps designs saved by name", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ schema: 4, customized: true, mode: "dark", experience: { palette: "rose" }, three3d: { style: "off" } }));
    const { settings } = renderHook(() => useTheme()).result.current;
    expect(settings.experience.palette).toBe(siteDesign.experience.palette);
    expect(settings.three3d.style).toBe(siteDesign.three3d.style);
  });

  it("is the colour index.html paints before the page has loaded", () => {
    const html = readFileSync("index.html", "utf8");
    expect(html).toContain(`--theme-background: ${STARTING.background}`);
    expect(html).toContain(`<meta name="theme-color" content="${STARTING.background}"`);
  });

  it("can be picked again in Settings", () => {
    const { result } = renderHook(() => useTheme());
    const start = pickDesign(result.current.settings);
    act(() => result.current.applyDesign(completeDesign({ experience: { palette: "rose" } })));
    act(() => result.current.applyDesign(completeDesign(DESIGN_WORLDS[0])));
    expect(pickDesign(result.current.settings)).toEqual(start);
  });
});

describe("design text and links", () => {
  it("survives a round trip and refuses anything else", () => {
    const base = pickDesign(SITE_SETTINGS);
    const design = { ...base, experience: { ...base.experience, palette: "rose", off: ["grain"] } };
    expect(designFromParam(designToParam(design, base), DESIGN_GROUPS)).toEqual({ experience: { palette: "rose", off: ["grain"] } });
    expect(decodeDesign(encodeDesign(design, base), DESIGN_GROUPS)).toEqual({ experience: { palette: "rose", off: ["grain"] } });
    ["", "hello", "[]", "3", '{"other":1}'].forEach((text) => expect(decodeDesign(text, DESIGN_GROUPS)).toBeNull());
    expect(designFromParam("%%%", DESIGN_GROUPS)).toBeNull();
  });
});

describe("the design studio", () => {
  it("applies a palette at once, and undo brings the old one back", () => {
    render(<Studio />);
    fireEvent.click(screen.getByRole("button", { name: "Ultraviolet", hidden: true }));
    expect(root.style.getPropertyValue("--theme-primary")).toBe("#b79cff");

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(root.style.getPropertyValue("--theme-primary")).toBe(STARTING.primary);
    fireEvent.click(screen.getByRole("button", { name: "Redo" }));
    expect(root.style.getPropertyValue("--theme-primary")).toBe("#b79cff");
  });

  it("switches a single animation", () => {
    render(<Studio />);
    const grain = screen.getByRole("switch", { name: /Noise/, hidden: true });
    expect(root.getAttribute("data-anim").split(" ")).toContain("grain");
    fireEvent.click(grain);
    expect(root.getAttribute("data-anim").split(" ")).not.toContain("grain");
    expect(root.getAttribute("data-anim").split(" ")).toHaveLength(29);
  });

  it("saves a design under a name and uses it again after a reset", () => {
    render(<Studio />);
    fireEvent.click(screen.getByRole("button", { name: "Emerald", hidden: true }));
    fireEvent.change(screen.getByLabelText("Name this design"), { target: { value: "Green one" } });
    fireEvent.click(screen.getByRole("button", { name: "Save design" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(root.style.getPropertyValue("--theme-primary")).toBe(STARTING.primary);

    fireEvent.click(screen.getByRole("button", { name: "Use Green one" }));
    expect(root.style.getPropertyValue("--theme-primary")).toBe("#5fe3a1");
  });

  it("copies a link, and says what is wrong with text that is not a design", async () => {
    const writeText = vi.fn().mockResolvedValue();
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<Studio />);
    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Link copied"));
    expect(writeText.mock.calls[0][0]).toMatch(/\/settings\?design=/);

    fireEvent.change(screen.getByLabelText("Paste a design"), { target: { value: "hello" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply design" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/not a design/);
  });

  it("asks before a shared link changes anything", () => {
    const base = pickDesign(SITE_SETTINGS);
    const param = designToParam({ ...base, experience: { ...base.experience, palette: "coral" } }, base);
    render(<Studio sharedDesign={param} />);
    expect(root.style.getPropertyValue("--theme-primary")).toBe(STARTING.primary);
    fireEvent.click(within(screen.getByRole("region", { name: "Shared design" })).getByRole("button", { name: "Use this design" }));
    expect(root.style.getPropertyValue("--theme-primary")).toBe("#ff8f7a");
  });

  it("resets the groups a design leaves out", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.updateSiteLookSettings({ background: "aurora" }));
    act(() => result.current.applyDesign(completeDesign({ experience: { palette: "rose" } })));
    expect(result.current.settings.look.background).not.toBe("aurora");
    expect(result.current.settings.experience.palette).toBe("rose");
  });
});
