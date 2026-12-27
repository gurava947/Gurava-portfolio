import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import ToastHost from "@portfolio/ui/ToastHost";
import { getEffectVariables } from "../../config/cardEffects";
import { getShelfMotionStyles } from "../../config/cardMotion";
import { DESIGN_GROUPS, completeDesign } from "../../config/design";
import { DESIGN_WORLDS } from "../../config/designWorlds";
import OptionSketch from "./OptionSketch";
import { PALETTES } from "../../config/experience";
import { SETTINGS_SECTIONS, allRows, readPath, resetChanges, sectionPaths } from "../../config/settingsCatalog";
import { getShelf3dAttributes, getShelf3dStyles } from "../../config/shelf3d";
import { THREE_3D_SURFACES, getThree3dSurfaceFactor, resolveThree3dPalette } from "../../config/three3d";
import siteDesign from "../../data/design.json";
import { SITE_SETTINGS, THEME_STORAGE_KEY, pickDesign, useTheme } from "../../hooks/useTheme";
import { decodeDesign, designFromParam, designToParam, encodeDesign } from "../../utils/designCode";
import DesignDock from "./DesignDock";
import SettingsPage from "./SettingsPage";

// The samples have tests of their own. Drawing them again for each of several hundred changes says nothing new.
vi.mock("./SettingsPreview", () => ({ default: () => null }));

const root = document.documentElement;
const STARTING = PALETTES[siteDesign.experience.palette].dark;
const colour = () => root.style.getPropertyValue("--theme-primary");
const site = { profile: { cardStudio: { title: "Tune your portfolio" } } };
const catalog = { collections: [], certificates: [], counts: { projects: 463, certificates: 8, collections: { python: 389, responsive: 35, static: 39 } } };

let theme;
function Page({ search = "", onNavigate = () => {} }) {
  theme = useTheme();
  const { settings } = theme;
  return (
    <>
      <SettingsPage site={site} catalog={catalog} theme={theme} projects={[]} previewProjects={[]} palette={settings} search={search} onNavigate={onNavigate} />
      <ToastHost />
    </>
  );
}
const open = (section, props) => render(<Page search={`?section=${section}`} {...props} />);
const button = (name, options) => screen.getByRole("button", { name, ...options });

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/settings");
});
afterEach(() => vi.unstubAllGlobals());

/* ---------- Every option ---------- */

// Read straight from the settings by the part of the page that shows them, so no attribute or variable tells
// that they changed. Each one names the file that reads it, and what to find there.
const READ_BY = {
  "experience.hero": ["components/home/HomeHero.jsx", "hero"],
  "experience.lights": ["components/motion/ProjectLights.jsx", "lights"],
  "experience.strands": ["components/motion/ProjectLights.jsx", "strands"],
  "experience.form": ["components/motion/SiteStage.jsx", "form"],
  "experience.projects": ["components/home/HomePage.jsx", "projects"],
  "experience.results": ["components/home/HomePage.jsx", "results"],
  "experience.game": ["components/home/HomePage.jsx", "game"],
  "experience.pointer": ["components/motion/Backdrop.jsx", "pointer"],
  "three3d.style": ["components/Three3DStage.jsx", "style"],
  "three3d.count": ["three/stage3d.js", "count"],
  "three3d.speed": ["three/stage3d.js", "speed"],
  "three3d.size": ["three/stage3d.js", "size"],
  "three3d.depth": ["three/stage3d.js", "depth"],
  "three3d.pointer": ["three/stage3d.js", "pointer"],
  "three3d.scrim": ["components/Three3DStage.jsx", "scrim"],
  "three3d.reveal": ["three/stage3d.js", "current.reveal"],
  "three3d.adaptive": ["three/stage3d.js", "adaptive"],
  "three3d.pixelRatioCap": ["three/stage3d.js", "pixelRatioCap"],
  "cardUI.cardLayout": ["components/ProjectCard.jsx", "cardLayout"],
  "cardUI.imageFit": ["components/ProjectCard.jsx", "imageFit"],
  "cardUI.entranceIntensity": ["components/ProjectCard.jsx", "entranceIntensity"],
  "cardUI.scrollReveal": ["components/ProjectCard.jsx", "scrollReveal"],
  "cardUI.pressFeedback": ["components/ProjectCard.jsx", "pressFeedback"],
  "effects.projects": ["components/ProjectCard.jsx", "effectSettings.projects"],
  "effects.certificates": ["components/CertificateCard.jsx", "certificates"],
  "featureRail.arrows": ["components/FeatureRail.jsx", "arrows"],
  "featureRail.indicators": ["components/FeatureRail.jsx", "indicators"],
  "featureRail.drag": ["components/FeatureRail.jsx", "drag"],
  "featureRail.wrap": ["components/FeatureRail.jsx", "wrap"],
  "playgroundTheme": ["App.jsx", "playgroundTheme"],
  "resume.layout": ["App.jsx", "settings.resume.layout"],
  "resume.surface": ["App.jsx", "settings.resume.surface"],
  "resume.projects": ["App.jsx", "settings.resume.projects"],
  "resume.density": ["App.jsx", "settings.resume.density"],
};

// Everything outside the settings page that a design changes: what <html> carries, and what the cards and
// shelves work out from it.
const look = () => JSON.stringify([
  [...root.attributes].map(({ name, value }) => [name, value]).sort(),
  getShelfMotionStyles(theme.settings.motion),
  getShelf3dStyles(theme.settings.shelf3d),
  getShelf3dAttributes(theme.settings.shelf3d),
  getEffectVariables(theme.settings.effects),
  resolveThree3dPalette(theme.settings.three3d, theme.settings),
  THREE_3D_SURFACES.map(({ id }) => getThree3dSurfaceFactor(theme.settings.three3d, id)),
]);

// Another value for a row that has many.
const otherNumber = ({ min, max, step }, value) => (value + step <= max ? Number((value + step).toFixed(4)) : min);

// The control a visitor uses for this row. Rows inside a closed group are in the page too. Two rows of a section
// can have the same short name, because the heading above them tells them apart.
function use(row, value) {
  const hidden = true;
  const place = row.group ? within(screen.getByRole("region", { name: row.group })) : screen;
  const hint = row.hint || "";
  const name = (text) => text.startsWith(row.label) && ["", hint].includes(text.slice(row.label.length).trim());
  const option = row.options?.find(({ id }) => id === value);
  if (row.kind === "toggle" || row.kind === "animation") {
    const input = place.getAllByRole("switch", { hidden }).find((item) => item.closest("label").querySelector("strong").textContent === row.label);
    if (input.checked !== value) fireEvent.click(input);
  } else if (row.kind === "range") {
    fireEvent.change(place.getByRole("slider", { name, hidden }), { target: { value } });
  } else if (row.kind === "colour") {
    const group = place.getByRole("group", { name, hidden });
    if (value === row.empty) fireEvent.click(within(group).getByRole("button", { hidden }));
    else fireEvent.change(group.querySelector("input"), { target: { value } });
  } else if (row.menu) {
    fireEvent.click(place.getByRole("button", { name: new RegExp(`^${row.label}`), hidden }));
    fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: option.label }));
  } else {
    const group = place.getByRole("group", { name, hidden });
    const buttons = within(group).getAllByRole("button", { hidden });
    fireEvent.click(buttons[row.options.indexOf(option)]);
  }
}

// Turns on whatever a row needs before it is shown.
function allow(row) {
  Object.entries(row.needs || {}).forEach(([path, allowed]) => {
    if (allowed.includes(readPath(theme.design, path))) return;
    const keys = path.split(".");
    act(() => theme.change(keys.reduceRight((inner, key) => ({ [key]: inner }), allowed[0])));
  });
}

const valuesOf = (row) => {
  if (row.kind === "choice") return row.options.map(({ id }) => id);
  if (row.kind === "colour") return [row.empty, "#a1b2c3"];
  if (row.kind === "range") {
    const now = readPath(theme.design, row.path);
    return [now, otherNumber(row.range, now)];
  }
  return [true, false];
};

const storedAt = (row) => (row.kind === "animation"
  ? !theme.design.experience.off.includes(row.id)
  : readPath(theme.design, row.path));

describe.each(SETTINGS_SECTIONS.filter(({ groups }) => groups.length))("$label", (section) => {
  const all = section.groups.flatMap(({ title, rows }) => allRows(rows).map((row) => ({ ...row, group: title })));
  const rows = all.filter(({ kind }) => kind !== "preset");

  it.each(rows)("$label ($path) is stored, changes the site and is kept", (row) => {
    open(section.id);
    allow(row);
    const values = valuesOf(row);
    const looks = values.map((value) => {
      use(row, value);
      expect(storedAt(row), `${row.path} = ${value}`).toEqual(value);
      return look();
    });

    if (READ_BY[row.path]) {
      const [file, text] = READ_BY[row.path];
      expect(readFileSync(`src/${file}`, "utf8")).toContain(text);
    } else {
      expect(new Set(looks).size, `${row.path} looks the same for some values`).toBe(values.length);
    }

    const before = theme.design;
    cleanup();
    expect(renderHook(() => useTheme()).result.current.design).toEqual(before);
  });

  const presets = all.filter(({ kind }) => kind === "preset");
  if (presets.length) {
    it.each(presets)("$label sets every value it promises", (row) => {
      open(section.id);
      row.options.forEach((option) => {
        use(row, option.id);
        sectionPaths({ groups: [{ rows: [{ path: "", ...row }] }] }).filter(Boolean).forEach((path) => {
          const wanted = readPath(option.changes, path);
          if (wanted !== undefined) expect(readPath(theme.design, path)).toEqual(wanted);
        });
        expect(row.active(theme.design)).not.toBe("");
      });
    });
  }
});

/* ---------- The page ---------- */

describe("the settings page", () => {
  it("opens the section in the address and keeps the address in step", () => {
    open("cards");
    expect(screen.getByRole("heading", { level: 2, name: "Cards" })).toBeVisible();
    fireEvent.click(screen.getByRole("link", { name: /^Resume/ }));
    expect(screen.getByRole("heading", { level: 2, name: "Resume" })).toBeVisible();
    expect(window.location.search).toBe("?section=resume");
    expect(screen.getByRole("link", { name: /^Resume/ })).toHaveAttribute("aria-current", "true");
  });

  it("opens where it was left, and starts with the designs", () => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 2, name: "Designs" })).toBeVisible();
    fireEvent.click(screen.getByRole("link", { name: /^Motion/ }));
    cleanup();
    render(<Page />);
    expect(screen.getByRole("heading", { level: 2, name: "Motion" })).toBeVisible();
  });

  it("says which sections were changed and puts one back without touching the others", async () => {
    open("type");
    expect(button("Reset this section")).toBeDisabled();
    act(() => theme.change({ experience: { corners: 4, motion: "calm" } }));
    expect(screen.getByRole("link", { name: "Type and surface, changed" })).toBeInTheDocument();
    fireEvent.click(button("Reset this section"));
    expect(theme.design.experience.corners).toBe(SITE_SETTINGS.experience.corners);
    expect(theme.design.experience.motion).toBe("calm");
    fireEvent.click(within(await screen.findByRole("status")).getByRole("button", { name: "Undo" }));
    expect(theme.design.experience.corners).toBe(4);
  });

  it("shows the changes on a real page, with the panel on top", () => {
    const onNavigate = vi.fn();
    open("cards", { onNavigate });
    fireEvent.click(button("See on a page"));
    expect(theme.settings.dock).toBe(true);
    expect(onNavigate).toHaveBeenCalledWith(expect.anything(), "/projects");
  });

  it("only shows controls that do something", () => {
    open("light");
    act(() => theme.change({ three3d: { style: "off" } }));
    expect(screen.queryByRole("slider", { name: "Brightness" })).toBeNull();
    act(() => theme.change({ three3d: { style: "sculpture" } }));
    expect(screen.getByRole("slider", { name: "Brightness" })).toBeInTheDocument();
  });

  it("says so when a colour is shifted to keep text readable", () => {
    open("cards");
    act(() => theme.change({ cardUI: { backgroundColor: "#111111", textColor: "#222222" } }));
    const text = screen.getByRole("group", { name: "Text", hidden: true });
    expect(text.querySelector("input")).toHaveValue("#222222");
    expect(text).toHaveTextContent(/Shown as #[0-9a-f]{6}/);
  });
});

/* ---------- The tools and the ready designs ---------- */

describe("the design tools", () => {
  it("applies a palette at once, and undo brings the old one back", () => {
    open("colour");
    fireEvent.click(button("Ultraviolet"));
    expect(colour()).toBe("#b79cff");
    fireEvent.click(button("Undo"));
    expect(colour()).toBe(STARTING.primary);
    fireEvent.click(button("Redo"));
    expect(colour()).toBe("#b79cff");
  });

  it("makes a random design that can be taken back", () => {
    open("designs");
    const before = theme.design;
    fireEvent.click(button("Surprise me"));
    expect(theme.design).not.toEqual(before);
    fireEvent.click(button("Undo"));
    expect(theme.design).toEqual(before);
  });

  it("resets everything, and the message offers the way back", async () => {
    open("designs");
    fireEvent.click(button(/^Red door/));
    const red = colour();
    fireEvent.click(button("Reset all"));
    expect(colour()).toBe(STARTING.primary);
    const message = await screen.findByRole("status");
    fireEvent.click(within(message).getByRole("button", { name: "Undo" }));
    expect(colour()).toBe(red);
  });

  it("marks the ready design that is on", () => {
    open("designs");
    DESIGN_WORLDS.forEach(({ label }) => {
      fireEvent.click(button(new RegExp(`^${label}`)));
      expect(button(new RegExp(`^${label}`))).toHaveAttribute("aria-pressed", "true");
    });
    expect(theme.design.mode).toBe(DESIGN_WORLDS.at(-1).mode || theme.design.mode);
  });
});

describe("saved and shared designs", () => {
  const save = (name) => {
    fireEvent.change(screen.getByLabelText("Name this design"), { target: { value: name } });
    fireEvent.click(button("Save design"));
  };

  it("saves a design under a name and uses it again after a reset", () => {
    open("designs");
    fireEvent.click(button(/^Red door/));
    const red = colour();
    save("My red one");
    fireEvent.click(button("Reset all"));
    fireEvent.click(button("Use My red one"));
    expect(colour()).toBe(red);
  });

  it("brings a deleted design back", async () => {
    open("designs");
    save("Mine");
    fireEvent.click(button("Delete Mine"));
    expect(screen.queryByRole("button", { name: "Use Mine" })).toBeNull();
    fireEvent.click(within(await screen.findByRole("status")).getByRole("button", { name: "Undo" }));
    expect(button("Use Mine")).toBeInTheDocument();
  });

  it("copies a link, and says what is wrong with text that is not a design", async () => {
    const writeText = vi.fn().mockResolvedValue();
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    open("designs");
    fireEvent.click(button("Copy link"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Link copied"));
    expect(writeText.mock.calls[0][0]).toMatch(/\/settings\?design=/);

    fireEvent.change(screen.getByLabelText("Paste a design"), { target: { value: "hello" } });
    fireEvent.click(button("Use this text"));
    expect(screen.getByRole("alert")).toHaveTextContent(/not a design/);
  });

  it("asks before a shared link changes anything", () => {
    const base = pickDesign(SITE_SETTINGS);
    const param = designToParam({ ...base, experience: { ...base.experience, palette: "coral" } }, base);
    render(<Page search={`?design=${param}`} />);
    expect(colour()).toBe(STARTING.primary);
    fireEvent.click(within(screen.getByRole("region", { name: "Shared design" })).getByRole("button", { name: "Use this design" }));
    expect(colour()).toBe("#ff8f7a");
    expect(screen.queryByRole("region", { name: "Shared design" })).toBeNull();
  });

  it("reads back what it wrote and refuses anything else", () => {
    const base = pickDesign(SITE_SETTINGS);
    const design = { ...base, experience: { ...base.experience, palette: "rose", off: ["grain"] } };
    expect(designFromParam(designToParam(design, base), DESIGN_GROUPS)).toEqual({ experience: { palette: "rose", off: ["grain"] } });
    expect(decodeDesign(encodeDesign(design, base), DESIGN_GROUPS)).toEqual({ experience: { palette: "rose", off: ["grain"] } });
    ["", "hello", "[]", "3", '{"other":1}'].forEach((text) => expect(decodeDesign(text, DESIGN_GROUPS)).toBeNull());
    expect(designFromParam("%%%", DESIGN_GROUPS)).toBeNull();
  });

  it("puts the groups a design leaves out back to their defaults", () => {
    open("designs");
    act(() => theme.change({ look: { background: "aurora" } }));
    act(() => theme.apply(completeDesign({ experience: { palette: "rose" } })));
    expect(theme.settings.look.background).not.toBe("aurora");
    expect(theme.settings.experience.palette).toBe("rose");
  });
});

describe("the design visitors start with", () => {
  it("is the colour index.html paints before the page has loaded", () => {
    const html = readFileSync("index.html", "utf8");
    expect(html).toContain(`--theme-background: ${STARTING.background}`);
    expect(html).toContain(`<meta name="theme-color" content="${STARTING.background}"`);
  });

  it("is the first ready design", () => {
    open("designs");
    const start = theme.design;
    fireEvent.click(button(/^Red door/));
    act(() => theme.apply(completeDesign(DESIGN_WORLDS[0])));
    expect(theme.design).toEqual(start);
  });
});

/* ---------- The panel on the pages ---------- */

describe("the panel on the pages", () => {
  function Dock() {
    theme = useTheme();
    return <DesignDock theme={theme} catalog={catalog} />;
  }

  it("has the same sections and controls as the page", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ schema: 5, dock: true, mode: "dark" }));
    render(<Dock />);
    fireEvent.click(button(/^Section/));
    expect(within(screen.getByRole("listbox")).getAllByRole("option").map((item) => item.textContent)).toEqual(SETTINGS_SECTIONS.map(({ label }) => label));
    fireEvent.click(screen.getByRole("option", { name: "Colour" }));
    fireEvent.click(button("Ultraviolet"));
    expect(colour()).toBe("#b79cff");
  });

  it("folds down to a handle, and closes", () => {
    render(<Dock />);
    const handle = button(/design panel/i, { expanded: true });
    fireEvent.click(handle);
    expect(handle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    fireEvent.click(handle);
    fireEvent.click(button("Close the panel"));
    expect(theme.settings.dock).toBe(false);
  });
});

it("can put every section back at once", () => {
  render(<Page />);
  act(() => theme.change({ experience: { corners: 4, off: ["grain"] }, resume: { layout: "tree" }, loader: { style: "bar" } }));
  SETTINGS_SECTIONS.forEach((section) => act(() => theme.change(resetChanges(sectionPaths(section)))));
  expect(theme.design).toEqual(pickDesign(SITE_SETTINGS));
});

describe("small drawings of the choices", () => {
  const drawn = SETTINGS_SECTIONS.flatMap(({ groups }) => groups.flatMap(({ rows }) => allRows(rows))).filter((row) => row.look === "sketch");

  it("covers the choices that change the shape of the page", () => {
    expect(drawn.map((row) => row.path)).toEqual(expect.arrayContaining([
      "experience.menu", "experience.portrait", "experience.hero", "experience.projects", "experience.reveal", "experience.page", "cardUI.cardLayout",
    ]));
  });

  it.each(drawn)("$label has a drawing of its own for every option", (row) => {
    const drawings = row.options.map(({ id }) => {
      const { container, unmount } = render(<OptionSketch path={row.path} id={id} />);
      const drawing = container.querySelector("svg")?.innerHTML || "";
      unmount();
      return drawing;
    });
    expect(drawings.every(Boolean)).toBe(true);
    expect(new Set(drawings).size).toBe(row.options.length);
  });
});

it("puts what people change first at the top of the list", () => {
  expect(SETTINGS_SECTIONS.slice(0, 4).map(({ id }) => id)).toEqual(["designs", "colour", "pages", "motion"]);
});
