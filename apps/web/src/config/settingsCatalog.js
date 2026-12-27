// Everything the settings page offers, as data. A row says where its value is kept, what to call it and which
// values it can have; components/settings draws the rows, the page and the floating panel share them, and
// settings.test.jsx tries every one.
//
// `needs` names another value a row depends on. The row is only shown while that value is one of the list,
// so there is never a control on the page that does nothing.
import { LOADER_SPEEDS } from "@portfolio/ui/loaderSettings";
import { ANIMATION_CATALOG } from "./animationCatalog";
import { CARD_IMAGE_HEIGHT_RANGES, CARD_NUMBER_RANGES } from "./cardUI";
import { CERTIFICATE_EFFECTS, PROJECT_EFFECTS } from "./cardEffects";
import { SHELF_MOTION_LIMITS, SHELF_MOTION_PRESETS } from "./cardMotion";
import { CARD_STYLE_PRESETS, getActiveCardPresetId, getCardPresetChanges } from "./cardPresets";
import { SITE_SETTINGS } from "./design";
import { ANIMATION_IDS, MOTION_LEVELS, PALETTES, RANGES } from "./experience";
import { RAIL_LAYOUTS, RAIL_LIMITS, RAIL_ORIENTATIONS } from "./featureRail";
import { DEFAULT_LAYOUT_SETTINGS, LAYOUT_AREAS, LAYOUT_PATTERNS, getLayoutPatternsForArea, getPatternAreas } from "./layoutPatterns";
import {
  SHELF_3D_DENSITIES, SHELF_3D_LAYOUT_PRESETS, SHELF_3D_LIMITS, SHELF_3D_MODELS, getShelf3dDensity, getShelf3dLayoutPreset,
} from "./shelf3d";
import { BACKGROUND_PATTERNS, FEATURED_STYLES, HEADLINE_STYLES, HERO_TEXT_STYLES, LOOK_GRADIENTS } from "./siteLook";
import { PLAYGROUND_THEME_OPTIONS } from "./themeSync";
import { THREE_3D_LIMITS, THREE_3D_STYLE_OPTIONS, THREE_3D_SURFACES } from "./three3d";

/* ---------- Ways to write a row ---------- */

// { deck: "One deck", stack: ["One by one", "A note"] } as options.
const named = (labels) => Object.entries(labels).map(([id, text]) => {
  const [label, note] = [text].flat();
  return { id, label, ...(note ? { note } : {}) };
});
const steps = (labels) => Object.entries(labels).map(([label, value]) => ({ label, value }));
const between = ([min, max], step = 1) => ({ min, max, step });

const choice = (path, label, options, extra) => ({ kind: "choice", path, label, options, ...extra });
const range = (path, label, limits, extra) => ({ kind: "range", path, label, range: limits, ...extra });
const toggle = (path, label, note, extra) => ({ kind: "toggle", path, label, note, ...extra });
const colour = (path, label, extra) => ({ kind: "colour", path, label, empty: "theme", ...extra });
// Closed until it is opened: values few people change one by one.
const fold = (label, note, rows, extra) => ({ kind: "fold", label, note, rows, ...extra });
// One tap that sets several values. `sets` names them, `active` finds which option they add up to.
const preset = (id, label, options, extra) => ({ kind: "preset", id, label, options, ...extra });

// One layout wherever it fits. The other places go back to the standard one, or two layouts could be on at once.
const layoutEverywhere = (id) => ({ ...DEFAULT_LAYOUT_SETTINGS, ...Object.fromEntries(getPatternAreas(id).map((area) => [area, id])) });

// Drawn with a small picture of each option (settings/OptionSketch.jsx).
const SKETCH = { look: "sketch" };

/* ---------- Conditions ---------- */

const OWN_COLOURS = { "experience.palette": ["custom"] };
const SCENE_ON = { "three3d.style": THREE_3D_STYLE_OPTIONS.map(({ id }) => id).filter((id) => id !== "off") };
const OWN_CORNERS = { "cardUI.ownCorners": [true] };
const EFFECTS_ON = { "effects.enabled": [true] };
const SHELF_MOVES = { "motion.preset": SHELF_MOTION_PRESETS.map(({ id }) => id).filter((id) => id !== "studio") };
const LOADER_ON = { "loader.enabled": [true] };

const STRENGTH = named({ subtle: "Subtle", medium: "Medium", strong: "Strong" });
const NONE_TO_MEDIUM = named({ none: "None", subtle: "Subtle", medium: "Medium" });

/* ---------- The sections ---------- */

const COLOUR = {
  id: "colour",
  label: "Colour",
  icon: "palette",
  page: "/",
  groups: [
    {
      rows: [
        choice("mode", "Light or dark", named({ dark: "Dark", light: "Light" })),
        choice("experience.palette", "Palette", [
          ...Object.entries(PALETTES).map(([id, { label, dark, light }]) => ({ id, label, colors: { dark, light } })),
          { id: "custom", label: "My own" },
        ], { look: "palette" }),
        fold("My own colours", "", [
          colour("experience.colors.primary", "Main", { empty: "", note: "Buttons, links and lights" }),
          colour("experience.colors.secondary", "Second", { empty: "", note: "The second light" }),
          colour("experience.colors.accent", "Accent", { empty: "", note: "Small highlights" }),
          colour("experience.colors.background", "Background", { empty: "", note: "Behind everything" }),
        ], { needs: OWN_COLOURS, open: true }),
        choice("look.preset", "Depth of the page", named({
          practice: ["Soft", "Light and airy behind the page"],
          cinematic: ["Deep", "Stronger contrast and glow behind the page"],
        })),
        choice("look.gradient", "Gradient", LOOK_GRADIENTS, { hint: "On titles and behind the page" }),
      ],
    },
  ],
};

const LIGHT = {
  id: "light",
  label: "Light and 3D",
  icon: "light",
  page: "/",
  groups: [
    {
      title: "Behind the page",
      rows: [
        choice("experience.light", "Large light", named({ beam: "Beam", pools: "Soft colour", none: "None" })),
        choice("look.background", "Pattern", BACKGROUND_PATTERNS, { menu: true }),
        choice("experience.lights", "One light for each project", named({ pages: "Every page", home: "Home page only", off: "Off" })),
        choice("experience.strands", "Strands of glass", named({ on: "Show", off: "Hide" }), {
          hint: "They hold the lights that write the name",
          needs: { "experience.hero": ["lights"], "experience.lights": ["pages", "home"] },
        }),
      ],
    },
    {
      title: "3D scene",
      rows: [
        choice("three3d.style", "Scene", THREE_3D_STYLE_OPTIONS, { menu: true }),
        choice("experience.form", "Shape", named({
          auto: "Change by section", halo: "Ring", sphere: "Ball", core: "Planet", layers: "Layers", wave: "Wave", knot: "Knot",
          helix: "Helix", orbit: "Orbit", brackets: "Code", cube: "Cube", bubble: "Chat", database: "Database", infinity: "Loop",
          chart: "Chart", hourglass: "Hourglass", loop: "Turning band", net: "Net", water: "Water rings",
        }), { menu: true, needs: { "three3d.style": ["sculpture"] } }),
        range("three3d.brightness", "Brightness", THREE_3D_LIMITS.brightness, { unit: "%", needs: SCENE_ON }),
        range("three3d.count", "Amount", THREE_3D_LIMITS.count, { needs: SCENE_ON }),
        range("three3d.speed", "Turning speed", THREE_3D_LIMITS.speed, { unit: "%", needs: SCENE_ON }),
        range("three3d.size", "Point size", THREE_3D_LIMITS.size, { needs: SCENE_ON }),
        range("three3d.depth", "Depth", THREE_3D_LIMITS.depth, { needs: SCENE_ON }),
        fold("Strength on each page", "Full strength is 100%", THREE_3D_SURFACES.map(({ id, label }) => (
          range(`three3d.surfaces.${id}`, label, THREE_3D_LIMITS.surfacePresence, { unit: "%" })
        )), { needs: SCENE_ON }),
        fold("Colours of the scene", "They follow the palette", [
          colour("three3d.colors.primary", "First colour", { empty: "" }),
          colour("three3d.colors.secondary", "Second colour", { empty: "" }),
          colour("three3d.colors.accent", "Third colour", { empty: "" }),
        ], { needs: SCENE_ON }),
        fold("How the scene behaves", "", [
          toggle("three3d.pointer", "Follows the pointer", "The scene moves with the mouse or a finger"),
          toggle("three3d.scrim", "Dims behind text", "Stays on by itself where text would be hard to read"),
          toggle("three3d.reveal", "Arrives while scrolling", "Fades in when its section is reached"),
          toggle("three3d.adaptive", "Saves power", "Draws less on a slow device"),
          range("three3d.pixelRatioCap", "Sharpness", THREE_3D_LIMITS.pixelRatioCap, { unit: "x", hint: "Higher is sharper and slower" }),
        ], { needs: SCENE_ON }),
      ],
    },
  ],
};

const MOTION = {
  id: "motion",
  label: "Motion",
  icon: "motion",
  page: "/",
  groups: [
    {
      rows: [
        choice("experience.motion", "How much", named(Object.fromEntries(Object.entries(MOTION_LEVELS).map(([id, { label }]) => [id, label]))), {
          hint: "If this device asks for less motion, that always wins",
        }),
        range("experience.speed", "Speed", RANGES.speed, { unit: "%" }),
        choice("experience.reveal", "Panels arrive", named({
          stand: ["Stand up", "They tilt up from the floor"],
          swing: ["Swing in", "They turn in from the side"],
          rise: ["Rise", "They come up from below"],
          unfold: ["Unfold", "They open from the top edge"],
          grow: ["Grow", "They grow from half their size"],
        }), SKETCH),
        choice("look.heroText", "The name on the home page", HERO_TEXT_STYLES, { menu: true }),
        choice("experience.page", "Between pages", named({
          depth: ["Depth", "The old page sinks, the new one comes forward"],
          slide: ["Slide", "Pages move sideways"],
          wipe: ["Wipe", "The new page uncovers from the top"],
          iris: ["Iris", "The new page opens through a growing circle"],
          fade: ["Fade", "Pages blend"],
        }), SKETCH),
        choice("experience.pointer", "Mouse pointer", named({ glow: "Soft light", ring: "Ring", none: "None" })),
        range("experience.tilt", "Card tilt", RANGES.tilt, { unit: "°", hint: "How far every card leans towards the pointer" }),
      ],
    },
    {
      title: `The ${ANIMATION_IDS.length} animations`,
      note: "{animations} on",
      rows: [
        preset("animations", "All of them", [
          { id: "on", label: "Turn all on", changes: { experience: { off: [] } } },
          { id: "off", label: "Turn all off", changes: { experience: { off: ANIMATION_IDS } } },
        ], {
          sets: ["experience.off"],
          active: ({ experience }) => ({ 0: "on", [ANIMATION_IDS.length]: "off" })[experience.off.length] || "",
        }),
        ...ANIMATION_CATALOG.map(({ id, label, items }) => fold(label, "", items.map((item) => ({
          kind: "animation", id: item.id, path: "experience.off", label: item.label, note: item.where,
        })), { id: `animations-${id}` })),
      ],
    },
  ],
};

const TYPE = {
  id: "type",
  label: "Type and surface",
  icon: "type",
  page: "/",
  groups: [
    {
      title: "Type",
      rows: [
        choice("experience.type", "Headings", named({
          signature: "Signature",
          duo: ["Light and bold", "One word light, one word heavy"],
          accent: ["Serif accent", "One word in a slanted serif"],
          mixed: ["Mixed sizes", "Words of different sizes, the last one slanted"],
          editorial: "Editorial",
          mono: "Code",
          clean: "Clean",
        })),
        choice("look.heading", "Page titles", HEADLINE_STYLES),
        toggle("look.textFx", "Effects on titles", "Turns the style above on or off everywhere"),
        range("experience.textSize", "Text size", RANGES.textSize, { unit: "%" }),
        choice("experience.space", "Space between sections", named({ compact: "Compact", regular: "Regular", roomy: "Roomy" })),
      ],
    },
    {
      title: "Surface",
      rows: [
        range("experience.corners", "Round corners", RANGES.corners, { unit: "px", steps: steps({ Square: 0, Soft: 16, Round: 28, Pill: 40 }) }),
        range("experience.glass", "Glass", RANGES.glass, { unit: "%", steps: steps({ Solid: 0, Frosted: 40, Clear: 70, Liquid: 100 }) }),
        range("experience.glow", "Glow", RANGES.glow, { unit: "%", steps: steps({ None: 0, Soft: 30, Strong: 70, Full: 100 }) }),
        range("experience.grain", "Film grain", RANGES.grain, { unit: "%" }),
        toggle("look.logo3d", "3D logo", "The sign beside the name in the header has depth"),
      ],
    },
  ],
};

const CORNERS = [["topLeft", "Top left"], ["topRight", "Top right"], ["bottomRight", "Bottom right"], ["bottomLeft", "Bottom left"]];
const EDGES = [["Top", "Top"], ["Right", "Right"], ["Bottom", "Bottom"], ["Left", "Left"]];
const HEIGHTS = [["mobile", "Phone"], ["tablet", "Tablet"], ["desktop", "Desktop"]];

const CARDS = {
  id: "cards",
  label: "Cards",
  icon: "cards",
  page: "/projects",
  groups: [
    {
      rows: [
        preset("cardLook", "Card looks", CARD_STYLE_PRESETS.map((look) => ({ id: look.id, label: look.label, note: look.note, changes: getCardPresetChanges(look) })), {
          hint: "Each one sets many of the values below",
          active: ({ cardUI }) => getActiveCardPresetId(cardUI),
        }),
        choice("cardUI.cardLayout", "Layout", named({
          rail: ["Slider", "One row to swipe through"],
          grid: ["Grid", "Even rows"],
          mosaic: ["Mosaic", "Cards of different sizes"],
          editorial: ["Editorial", "A list with fine lines"],
          poster: ["Poster", "Large pictures"],
          depth: ["3D shelf", "Leaning cards in one row"],
        }), SKETCH),
        choice("cardUI.shadowDepth", "Shadow", named({ none: "None", soft: "Soft", raised: "Raised", floating: "Floating" })),
        choice("cardUI.cardGap", "Space between cards", named({ compact: "Compact", cozy: "Cozy", spacious: "Spacious" })),
      ],
    },
    {
      title: "Shape",
      rows: [
        toggle("cardUI.ownCorners", "Own corners for cards", "Off: cards follow Round corners in Type and surface"),
        range("cardUI.radius", "Card corners", between(CARD_NUMBER_RANGES.radius), {
          unit: "px", steps: steps({ Flat: 4, Soft: 20, Round: 32 }), needs: OWN_CORNERS, sets: CORNERS.map(([key]) => `cardUI.${key}Radius`),
        }),
        fold("Each corner", "", CORNERS.map(([key, label]) => range(`cardUI.${key}Radius`, label, between(CARD_NUMBER_RANGES.radius), { unit: "px" })), { needs: OWN_CORNERS }),
        range("cardUI.maxWidth", "Largest width", between(CARD_NUMBER_RANGES.maxWidth, 10), { unit: "px", steps: steps({ Compact: 380, Balanced: 460, Wide: 520 }) }),
        range("cardUI.minHeight", "Smallest height", between(CARD_NUMBER_RANGES.minHeight, 10), { unit: "px" }),
        fold("Each edge", "Width and colour", EDGES.flatMap(([key, label]) => [
          range(`cardUI.border${key}Width`, label, between(CARD_NUMBER_RANGES.borderTopWidth), { unit: "px" }),
          colour(`cardUI.border${key}Color`, `${label} colour`),
        ])),
      ],
    },
    {
      title: "Picture",
      rows: [
        choice("cardUI.imageFit", "Picture", named({ contain: ["Fit", "The whole picture"], cover: ["Fill", "No empty space around it"] })),
        fold("Picture height", "Phone, tablet and desktop", [
          ...HEIGHTS.map(([key, label]) => range(`cardUI.${key}ImageHeight`, label, between(CARD_IMAGE_HEIGHT_RANGES[`${key}ImageHeight`], 5), { unit: "px" })),
        ], { resets: true }),
      ],
    },
    {
      title: "Colour and text",
      rows: [
        colour("cardUI.backgroundColor", "Card"),
        colour("cardUI.textColor", "Text"),
        colour("cardUI.borderColor", "Edge"),
        choice("cardUI.fontFamily", "Font", named({ theme: "Site font", system: "System", arial: "Arial", georgia: "Georgia", monospace: "Code" })),
        range("cardUI.fontSize", "Text size", between(CARD_NUMBER_RANGES.fontSize), { unit: "px" }),
        range("cardUI.fontWeight", "Text weight", between(CARD_NUMBER_RANGES.fontWeight, 50)),
      ],
    },
    {
      title: "Movement",
      rows: [
        choice("cardUI.hoverHighlight", "Highlight when pointed at", NONE_TO_MEDIUM),
        range("cardUI.hoverScale", "Grow when pointed at", between(CARD_NUMBER_RANGES.hoverScale, 0.005), {
          show: (value) => `${Number(((value - 1) * 100).toFixed(1))}%`, steps: steps({ Still: 1, Lift: 1.02, Float: 1.04 }),
        }),
        range("cardUI.transitionDuration", "Time", between(CARD_NUMBER_RANGES.transitionDuration, 10), { unit: " ms" }),
        choice("cardUI.transitionEasing", "Start and stop", named({ smooth: ["Smooth", "Quick start, soft landing"], standard: ["Even", "The same at both ends"] })),
        choice("cardUI.entranceIntensity", "Project cards arrive", NONE_TO_MEDIUM),
        toggle("cardUI.scrollReveal", "Arrive while scrolling", "Each project card arrives when it is reached"),
        toggle("cardUI.pressFeedback", "Answer a press", "A card sinks a little under a finger or a click"),
        toggle("cardUI.deviceSwitchTransition", "Move on a change of screen size", "The preview of a project glides between phone, tablet and desktop"),
      ],
    },
    {
      title: "3D effects",
      rows: [
        toggle("effects.enabled", "3D effects on cards", "Effects that follow the pointer"),
        choice("effects.projects", "Project cards", PROJECT_EFFECTS, { needs: EFFECTS_ON }),
        choice("effects.certificates", "Certificate cards", CERTIFICATE_EFFECTS, { needs: EFFECTS_ON }),
        choice("effects.intensity", "Strength", STRENGTH, { needs: EFFECTS_ON, hint: "The lean itself is Card tilt in Motion" }),
      ],
    },
  ],
};

const SHELVES = {
  id: "shelves",
  label: "Shelves and slider",
  icon: "shelves",
  page: "/projects",
  groups: [
    {
      title: "Project shelves",
      rows: [
        preset("shelfLayout", "Ready layouts", SHELF_3D_LAYOUT_PRESETS.map(({ id, label, note, layout }) => ({ id, label, note, changes: { shelf3d: layout } })), {
          active: ({ shelf3d }) => getShelf3dLayoutPreset(shelf3d)?.id || "",
        }),
        preset("shelfModel", "Model", SHELF_3D_MODELS.map(({ id, label, note, values }) => ({ id, label, note, changes: { shelf3d: { model: id, ...values } } })), {
          sets: ["shelf3d.model"],
          active: ({ shelf3d }) => shelf3d.model,
        }),
        preset("shelfDensity", "Room", SHELF_3D_DENSITIES.map(({ id, label, gap }) => ({ id, label, changes: { shelf3d: { gap } } })), {
          active: ({ shelf3d }) => getShelf3dDensity(shelf3d)?.id || "",
        }),
        choice("shelf3d.columns", "Columns", [1, 2, 3].map((id) => ({ id, label: String(id) }))),
        choice("shelf3d.rows", "Rows", [1, 2].map((id) => ({ id, label: String(id) }))),
        fold("Size and depth", "", [
          range("shelf3d.cardWidth", "Width", SHELF_3D_LIMITS.cardWidth, { show: (value) => (value === 720 ? "Fits the screen" : `${value}px`) }),
          range("shelf3d.cardHeight", "Height", SHELF_3D_LIMITS.cardHeight, { unit: "px" }),
          range("shelf3d.gap", "Space", SHELF_3D_LIMITS.gap, { unit: "px" }),
          range("shelf3d.tilt", "Tilt", SHELF_3D_LIMITS.tilt, { unit: "°" }),
          range("shelf3d.lift", "Lift", SHELF_3D_LIMITS.lift, { unit: "°" }),
          range("shelf3d.depth", "Depth", SHELF_3D_LIMITS.depth, { unit: "px" }),
          range("shelf3d.perspective", "Perspective", SHELF_3D_LIMITS.perspective, { unit: "px", hint: "Lower looks closer" }),
        ]),
        toggle("shelf3d.panes", "Pictures behind the first", "Two more prints stand behind the front one"),
        toggle("shelf3d.reflection", "Reflection", "A mirror image under the shelf"),
        toggle("shelf3d.stack", "Stacked edges", "The edges of more cards show under the shelf"),
      ],
    },
    {
      title: "How shelves move",
      rows: [
        choice("motion.preset", "Movement", SHELF_MOTION_PRESETS),
        choice("motion.intensity", "Strength", STRENGTH, { needs: SHELF_MOVES }),
        range("motion.duration", "Time", SHELF_MOTION_LIMITS.duration, { unit: " ms", needs: SHELF_MOVES }),
        range("motion.delay", "Time between cards", SHELF_MOTION_LIMITS.delay, { unit: " ms", needs: SHELF_MOVES }),
      ],
    },
    {
      title: "Project slider",
      note: "Featured and related projects",
      rows: [
        choice("featureRail.layout", "Layout", RAIL_LAYOUTS),
        choice("featureRail.orientation", "Direction", RAIL_ORIENTATIONS),
        range("featureRail.cardWidth", "Card width", RAIL_LIMITS.cardWidth, { unit: "px" }),
        range("featureRail.cardHeight", "Card height", RAIL_LIMITS.cardHeight, { show: (value) => (value ? `${value}px` : "By content") }),
        range("featureRail.gap", "Space", RAIL_LIMITS.gap, { unit: "px" }),
        range("featureRail.cardsPerView", "Cards in view", RAIL_LIMITS.cardsPerView, { show: (value) => (value ? String(value) : "By width") }),
        range("featureRail.padding", "Room at the edges", RAIL_LIMITS.padding, { unit: "px" }),
        toggle("featureRail.arrows", "Arrows", "Buttons to the next and the previous card", { needs: { "featureRail.layout": ["carousel"] } }),
        toggle("featureRail.indicators", "Dots", "Show where you are", { needs: { "featureRail.layout": ["carousel"] } }),
        toggle("featureRail.drag", "Dragging", "Pull the row with the mouse", { needs: { "featureRail.layout": ["carousel"] } }),
        toggle("featureRail.wrap", "Goes round", "After the last card comes the first", { needs: { "featureRail.layout": ["carousel"] } }),
      ],
    },
  ],
};

const AREA_NOTES = {
  homeHero: "The introduction beside the picture",
  homeCollections: "{collections} collections",
  projectCards: "{projects} projects",
  certificateCards: "{certificates} certificates",
  projectPages: "Introduction, preview and text",
  internalPages: "Lists and certificate pages",
};

const PAGES = {
  id: "pages",
  label: "Menu and pages",
  icon: "pages",
  page: "/",
  groups: [
    {
      title: "On every page",
      rows: [
        choice("experience.menu", "Menu", named({
          side: ["At the side", "A column of glass. Its icons grow under the pointer"],
          top: ["On top", "One bar with words"],
        }), { ...SKETCH, hint: "A phone keeps its bar at the bottom" }),
        choice("experience.portrait", "Your photo", named({
          dots: ["Made of dots", "Dots fly in and become the photo"],
          plain: ["Plain", "The photo at once"],
          off: ["Hidden", "Your initial in its place"],
        }), { ...SKETCH, hint: "On the home page with Project lights, on the resume and in the menu" }),
      ],
    },
    {
      title: "Home page",
      rows: [
        choice("experience.hero", "Top of the page", named({
          lights: ["Project lights", "One light for each project writes the name"],
          orb: ["Particle orb", "The name over a ball of points"],
          flow: ["App diagram", "How the live apps are connected"],
          stack: ["Stack", "The layers of an app"],
          ring: ["Turning ring", "The layers on a ring"],
          deck: ["Fanned deck", "The layers as a fan of cards"],
          shelves: ["Project shelves", "The first design of this site"],
        }), SKETCH),
        choice("experience.projects", "Projects", named({
          deck: ["One deck", "Cards that open to the full width"],
          stack: ["One by one", "Each project pins while you scroll"],
          round: ["Turning ring", "Scrolling turns the cards in 3D. The heaviest one for a phone"],
        }), SKETCH),
        choice("look.featured", "Featured builds", FEATURED_STYLES),
        choice("experience.results", "Certificates", named({ scores: ["Scores", "A list of courses with results"], cards: ["Cards", "Pictures of the certificates"] }), SKETCH),
        choice("experience.game", "Ball game", named({ on: "Show", off: "Hide" })),
      ],
    },
    {
      title: "Layouts",
      rows: [
        preset("layoutEverywhere", "The same everywhere it fits", LAYOUT_PATTERNS.map(({ id, label, note }) => ({
          id, label, note, changes: { layout: layoutEverywhere(id) },
        })), {
          look: "pattern",
          active: ({ layout }) => LAYOUT_PATTERNS.find(({ id }) => Object.entries(layoutEverywhere(id)).every(([area, value]) => layout[area] === value))?.id || "",
        }),
        ...LAYOUT_AREAS.map((area) => fold(area.label, AREA_NOTES[area.id], [
          choice(`layout.${area.id}`, area.label, getLayoutPatternsForArea(area.id), { look: "pattern", hideLabel: true }),
        ], area.id === "homeHero" ? { needs: { "experience.hero": ["flow", "stack", "ring", "deck", "shelves"] } } : {})),
      ],
    },
    {
      title: "Python editor",
      rows: [choice("playgroundTheme", "Light or dark", PLAYGROUND_THEME_OPTIONS.map(({ value, label, hint }) => ({ id: value, label, note: hint })))],
    },
  ],
};

const RESUME = {
  id: "resume",
  label: "Resume",
  icon: "resume",
  page: "/resume",
  groups: [
    {
      rows: [
        choice("resume.layout", "Sections", named({ cards: ["Cards", "A card for each entry"], tree: ["Tree", "Entries hang on one line"], horizontal: ["Side by side", "Entries in a row"] })),
        choice("resume.surface", "Paper", named({ theme: "Theme", soft: "Soft", glass: "Glass", contrast: "High contrast" })),
        choice("resume.projects", "All projects", named({ cards: "Cards", tree: "Tree", list: "List" })),
        choice("resume.density", "Room between projects", named({ comfortable: "Comfortable", compact: "Compact" })),
      ],
    },
  ],
};

const LOADING = {
  id: "loading",
  label: "Loading",
  icon: "loading",
  page: "/projects",
  groups: [
    {
      rows: [
        toggle("loader.enabled", "Loading sign", "A moving sign while something loads"),
        choice("loader.style", "Sign", named({ ring: "Ring", dots: "Dots", bar: "Bar", shapes: ["Page shapes", "The outline of what is coming"] }), { needs: LOADER_ON }),
        choice("loader.speed", "Speed", LOADER_SPEEDS.map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) })), { needs: LOADER_ON }),
        toggle("loader.labels", "Words", "Say what is loading"),
      ],
    },
  ],
};

export const SETTINGS_SECTIONS = [
  { id: "designs", label: "Designs", icon: "designs", page: "/", groups: [] },
  // What most people change comes first, the fine tuning after it.
  COLOUR, PAGES, MOTION, LIGHT, TYPE, CARDS, SHELVES, RESUME, LOADING,
];

/* ---------- Reading and changing a row ---------- */

export const readPath = (settings, path) => path.split(".").reduce((value, key) => value?.[key], settings);

export const changesFor = (path, value) => path.split(".").reduceRight((inner, key) => ({ [key]: inner }), value);

// The settings with this row at `value`. "Card corners" sets all four corners with it, and an animation is
// kept as a list of the ones that are off.
export function rowChanges(row, value) {
  if (row.kind === "animation") {
    return ({ experience: { off } }) => ({ experience: { off: value ? off.filter((id) => id !== row.id) : [...off.filter((id) => id !== row.id), row.id] } });
  }
  return [row.path, ...(row.sets || [])].reduce((changes, path) => mergeChanges(changes, changesFor(path, value)), {});
}

export function mergeChanges(first, second) {
  const merged = { ...first };
  Object.entries(second).forEach(([key, value]) => {
    const group = value && typeof value === "object" && !Array.isArray(value);
    merged[key] = group ? mergeChanges(merged[key] || {}, value) : value;
  });
  return merged;
}

export const isShown = (row, settings) => !row.needs
  || Object.entries(row.needs).every(([path, allowed]) => allowed.includes(readPath(settings, path)));

// Rows and the rows folded inside them. A folded row also needs what its fold needs.
export const allRows = (rows) => rows.flatMap((row) => {
  if (!row.rows) return [row];
  return allRows(row.rows).map((inner) => (row.needs ? { ...inner, needs: { ...row.needs, ...inner.needs } } : inner));
});

const pathsOf = (row) => [row.path, ...(row.sets || [])].filter(Boolean);
export const sectionPaths = (section) => [...new Set(section.groups.flatMap((group) => allRows(group.rows)).flatMap(pathsOf))];

const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

// Which of these values are not the site's own.
export const changedPaths = (paths, settings) => paths.filter((path) => !same(readPath(settings, path), readPath(SITE_SETTINGS, path)));

// Puts values back to the ones every visitor starts with.
export const resetChanges = (paths) => paths.reduce((changes, path) => mergeChanges(changes, changesFor(path, readPath(SITE_SETTINGS, path))), {});
