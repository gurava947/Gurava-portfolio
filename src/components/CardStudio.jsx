import "../styles/settings-studio.css";
import { lazy, memo, Suspense, useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import { CARD_QUICK_CONTROLS, CARD_STYLE_PRESETS, getActiveCardPresetId } from "../config/cardPresets";
import { DEFAULT_CARD_UI_SETTINGS, DEFAULT_LOADER_SETTINGS, normalizeCardUISettings, normalizeLoaderSettings } from "../hooks/useTheme";
import { getCardStyleVariables, sameCardSettings } from "../utils/cardStyle";
import CardPreviewDialog from "./CardPreviewDialog";
import { LoadSpinner } from "./LoadSpinner";
import MaterialSymbol from "./MaterialSymbol";
import ProfileIcon from "./ProfileIcon";
import ProjectCard from "./ProjectCard";

const CardEffectsStudio = lazy(() => import("./CardEffectsStudio"));
const CardMotionStudio = lazy(() => import("./CardMotionStudio"));
const LayoutStudio = lazy(() => import("./LayoutStudio"));
const StudioSelect = lazy(() => import("./ui/StudioSelect"));
const SiteLookStudio = lazy(() => import("./SiteLookStudio"));
const Shelf3DStudio = lazy(() => import("./Shelf3DStudio"));
const FeatureRailStudio = lazy(() => import("./FeatureRailStudio"));
const Three3DStudio = lazy(() => import("./Three3DStudio"));

function OptionGlyph({ name }) {
  const common = {
    "aria-hidden": true,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: 1.9,
    viewBox: "0 0 24 24",
  };
  if (name === "image") return <svg {...common}><rect x="3.5" y="4.5" width="17" height="15" rx="2.4" /><circle cx="9" cy="10" r="1.6" /><path d="m4.5 17 4.8-4.7 3.4 3.3 3.2-3.1 3.6 3.6" /></svg>;
  if (name === "layout") return <svg {...common}><rect x="3.5" y="3.5" width="17" height="17" rx="2.6" /><path d="M3.5 9.5h17M9.5 9.5v11" /></svg>;
  if (name === "shadow") return <svg {...common}><rect x="4" y="4" width="12" height="12" rx="2.4" /><path d="M8 20h10a2 2 0 0 0 2-2V8" /></svg>;
  if (name === "spacing") return <svg {...common}><path d="M4.5 7.5v9M19.5 7.5v9M8.5 12h7" /><path d="m10.5 10-2 2 2 2m3-4 2 2-2 2" /></svg>;
  if (name === "type") return <svg {...common}><path d="M4.5 7V5.5h15V7M12 5.5v13M8.8 18.5h6.4" /></svg>;
  if (name === "spark") return <svg {...common}><path d="m12 3.5 1.7 4.6 4.6 1.7-4.6 1.7L12 16.1l-1.7-4.6-4.6-1.7 4.6-1.7L12 3.5Z" /><path d="m18.5 15 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" /></svg>;
  if (name === "easing") return <svg {...common}><path d="M4 18.5C10 18.5 10 5.5 20 5.5" /><path d="M16.8 5.5H20v3.2" /></svg>;
  if (name === "motion") return <svg {...common}><path d="M5 8.5h9M5 12h13M5 15.5h7" /><path d="m17 8.5 2 2-2 2" /></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="7.5" /></svg>;
}

const CARD_UI_CONTROL_ICONS = {
  imageFit: "image",
  cardLayout: "layout",
  shadowDepth: "shadow",
  cardGap: "spacing",
  fontFamily: "type",
  hoverHighlight: "spark",
  transitionEasing: "easing",
  entranceIntensity: "motion",
};

const CARD_UI_NUMBER_CONTROLS = {
  Shape: [
    ["radius", "Overall radius", 0, 40, 1, "px"],
    ["topLeftRadius", "Top-left radius", 0, 40, 1, "px"],
    ["topRightRadius", "Top-right radius", 0, 40, 1, "px"],
    ["bottomRightRadius", "Bottom-right radius", 0, 40, 1, "px"],
    ["bottomLeftRadius", "Bottom-left radius", 0, 40, 1, "px"],
  ],
  Borders: [
    ["borderTopWidth", "Top border width", 0, 8, 1, "px"],
    ["borderRightWidth", "Right border width", 0, 8, 1, "px"],
    ["borderBottomWidth", "Bottom border width", 0, 8, 1, "px"],
    ["borderLeftWidth", "Left border width", 0, 8, 1, "px"],
  ],
  Sizing: [
    ["maxWidth", "Card max width", 240, 520, 10, "px"],
    ["minHeight", "Card minimum height", 0, 600, 10, "px"],
  ],
  CardHeight: [
    ["mobileImageHeight", "Mobile image height", 120, 240, 5, "px"],
    ["tabletImageHeight", "Tablet image height", 140, 280, 5, "px"],
    ["desktopImageHeight", "Desktop image height", 160, 320, 5, "px"],
  ],
  Typography: [
    ["fontSize", "Font size", 12, 24, 1, "px"],
    ["fontWeight", "Font weight", 300, 800, 100, ""],
  ],
  Motion: [
    ["hoverScale", "Hover scale", 1, 1.04, 0.01, "×"],
    ["tiltIntensity", "3D tilt intensity", 0, 14, 1, "°"],
    ["transitionDuration", "Transition duration", 0, 600, 25, "ms"],
  ],
};

const CARD_UI_COLOR_CONTROLS = [
  ["backgroundColor", "Card background"],
  ["borderColor", "Card border"],
  ["textColor", "Card text"],
  ["borderTopColor", "Top border"],
  ["borderRightColor", "Right border"],
  ["borderBottomColor", "Bottom border"],
  ["borderLeftColor", "Left border"],
];

const CARD_UI_SELECT_CONTROLS = [
  ["fontFamily", "Font family", [
    ["theme", "Theme default"], ["system", "System UI"], ["arial", "Arial"], ["georgia", "Georgia"], ["monospace", "Monospace"],
  ]],
  ["hoverHighlight", "Hover highlight", [
    ["none", "None"], ["subtle", "Subtle"], ["medium", "Medium"],
  ]],
  ["transitionEasing", "Transition easing", [
    ["smooth", "Smooth"], ["standard", "Standard"],
  ]],
  ["entranceIntensity", "Entrance animation", [
    ["none", "None"], ["subtle", "Subtle"], ["medium", "Medium"],
  ]],
];

const CARD_UI_LAYOUT_CONTROLS = [
  ["imageFit", "Image fit", [
    ["contain", "Fit · show the full preview"],
    ["cover", "Fill · crop the edges"],
  ]],
  ["cardLayout", "Card layout", [
    ["grid", "Studio grid"],
    ["mosaic", "Bento mosaic"],
    ["editorial", "Editorial index"],
    ["poster", "Poster overlay"],
    ["rail", "Side-scroll rail"],
    ["depth", "3D side-scroll rail"],
  ]],
];

const CARD_UI_SURFACE_CONTROLS = [
  ["shadowDepth", "Shadow depth", [
    ["none", "None"], ["soft", "Soft"], ["raised", "Raised"], ["floating", "Floating"],
  ]],
  ["cardGap", "Card spacing", [
    ["compact", "Compact"], ["cozy", "Cozy"], ["spacious", "Spacious"],
  ]],
];

/* One memoised row per control, keyed off the module-level descriptor it renders. Dragging any dial
 * used to re-render all thirty of them — seven StudioSelect instances included, each with its own
 * effects and portal logic — which is what put forty milliseconds between a pointer move and the
 * preview answering. A row now re-renders only when its own value moves. */
const CardUIRangeRow = memo(function CardUIRangeRow({ control, value, onChange }) {
  const [key, label, min, max, step, unit] = control;
  return (
    <div className="card-ui-range">
      <div>
        <label htmlFor={`card-ui-${key}`}>{label}</label>
        <output htmlFor={`card-ui-${key}`}>{value}{unit}</output>
      </div>
      <input
        id={`card-ui-${key}`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(key, Number(event.target.value))}
      />
    </div>
  );
});

const CardUISelectRow = memo(function CardUISelectRow({ control, value, onChange }) {
  const [key, label, pairs] = control;
  return (
    <StudioSelect
      id={`card-ui-${key}`}
      label={label}
      icon={<OptionGlyph name={CARD_UI_CONTROL_ICONS[key]} />}
      value={value}
      options={pairs.map(([optionValue, text]) => ({ value: optionValue, label: text }))}
      onChange={(nextValue) => onChange(key, nextValue)}
    />
  );
});

const CardUIColorRow = memo(function CardUIColorRow({ control, value, onChange, themeMode }) {
  const [setting, label] = control;
  const dark = themeMode === "dark";
  const themeColor = setting === "backgroundColor" ? (dark ? "#202822" : "#ffffff")
    : setting === "textColor" ? (dark ? "#eef2e8" : "#18231d")
      : dark ? "#3a453b" : "#dfe8d9";

  return (
    <div className="card-ui-color-control">
      <label htmlFor={`card-ui-${setting}`}>{label}</label>
      <div className="card-ui-color-row">
        <input
          id={`card-ui-${setting}`}
          type="color"
          value={value === "theme" ? themeColor : value}
          onChange={(event) => onChange(setting, event.target.value)}
          aria-label={`${label} color`}
        />
        <button
          type="button"
          className="card-ui-theme-color"
          onClick={() => onChange(setting, "theme")}
          aria-pressed={value === "theme"}
        >
          Theme
        </button>
      </div>
    </div>
  );
});

const CardUIToggleRow = memo(function CardUIToggleRow({ control, checked, onChange }) {
  const [key, label] = control;
  return (
    <label className="card-ui-toggle" htmlFor={`card-ui-${key}`}>
      <input id={`card-ui-${key}`} type="checkbox" checked={checked} onChange={(event) => onChange(key, event.target.checked)} />
      <span>{label}</span>
    </label>
  );
});

const CARD_UI_TOGGLES = [
  ["scrollReveal", "Scroll reveal"],
  ["pressFeedback", "Click and press feedback"],
  ["deviceSwitchTransition", "Preview device transition"],
];

const DEFAULT_CARD_IMAGE_HEIGHTS = { mobileImageHeight: 150, tabletImageHeight: 175, desktopImageHeight: 190 };

const CardUISettings = memo(function CardUISettings({ settings, onChange, themeMode }) {
  const setValue = useCallback((key, value) => {
    if (key === "radius") {
      onChange({
        radius: value,
        topLeftRadius: value,
        topRightRadius: value,
        bottomRightRadius: value,
        bottomLeftRadius: value,
      });
      return;
    }
    onChange({ [key]: value });
  }, [onChange]);

  const resetHeights = useCallback(() => onChange(DEFAULT_CARD_IMAGE_HEIGHTS), [onChange]);

  const rangeControl = (control) => (
    <CardUIRangeRow key={control[0]} control={control} value={settings[control[0]]} onChange={setValue} />
  );

  const selectControl = (control) => (
    <CardUISelectRow key={control[0]} control={control} value={settings[control[0]]} onChange={setValue} />
  );

  const colorControl = (control) => (
    <CardUIColorRow key={control[0]} control={control} value={settings[control[0]]} onChange={setValue} themeMode={themeMode} />
  );

  const toggleControl = (control) => (
    <CardUIToggleRow key={control[0]} control={control} checked={Boolean(settings[control[0]])} onChange={setValue} />
  );

  return (
    <fieldset className="card-ui-settings">
      <legend>Fine-tune</legend>
      <p className="card-ui-hint">Preview any change here, then choose Apply to keep it. These settings are global: every project card shares them. Low-contrast custom colors return to theme colors.</p>

      <details className="card-ui-details">
        <summary><span>Layout &amp; media</span><small>Bento, editorial, poster, rail</small></summary>
        <div className="card-ui-settings-grid">
          {CARD_UI_LAYOUT_CONTROLS.map(selectControl)}
          {CARD_UI_SURFACE_CONTROLS.map(selectControl)}
        </div>
      </details>

      <details className="card-ui-details">
        <summary><span>Colors</span><small>Surface, border, text</small></summary>
        <div className="card-ui-settings-grid">
          {CARD_UI_COLOR_CONTROLS.slice(0, 3).map(colorControl)}
        </div>
      </details>

      <details className="card-ui-details">
        <summary><span>Shape &amp; size</span><small>Rounding, width, height</small></summary>
        <div className="card-ui-settings-grid">
          {CARD_UI_NUMBER_CONTROLS.Shape.map(rangeControl)}
          {CARD_UI_NUMBER_CONTROLS.Sizing.map(rangeControl)}
        </div>
      </details>

      <details className="card-ui-details">
        <summary><span>Borders</span><small>Widths and edges</small></summary>
        <div className="card-ui-settings-grid">
          {CARD_UI_NUMBER_CONTROLS.Borders.map(rangeControl)}
          {CARD_UI_COLOR_CONTROLS.slice(3).map(colorControl)}
        </div>
      </details>

      <details className="card-ui-details">
        <summary><span>Card height</span><small>Thumbnail sizes</small></summary>
        <div className="card-ui-details-heading">
          <span>Portfolio thumbnail heights by screen size</span>
          <button
            type="button"
            className="card-ui-reset"
            onClick={resetHeights}
          >
            Reset height
          </button>
        </div>
        <div className="card-ui-settings-grid">
          {CARD_UI_NUMBER_CONTROLS.CardHeight.map(rangeControl)}
        </div>
      </details>

      <details className="card-ui-details">
        <summary><span>Typography</span><small>Family, size, weight</small></summary>
        <div className="card-ui-settings-grid">
          {CARD_UI_SELECT_CONTROLS.slice(0, 1).map(selectControl)}
          {CARD_UI_NUMBER_CONTROLS.Typography.map(rangeControl)}
        </div>
      </details>

      <details className="card-ui-details">
        <summary><span>Motion</span><small>Hover, entrance, feedback</small></summary>
        <div className="card-ui-settings-grid">
          {CARD_UI_SELECT_CONTROLS.slice(1).map(selectControl)}
          {CARD_UI_NUMBER_CONTROLS.Motion.map(rangeControl)}
          <div className="card-ui-toggles">
            {CARD_UI_TOGGLES.map(toggleControl)}
          </div>
        </div>
      </details>
    </fieldset>
  );
});

/* The studio sections, in the order they are mounted. `headingId` is the
 * `aria-labelledby` target already on each panel, so the jump list does not have to own those ids;
 * `selector` covers the one block (fine-tune) that has no heading of its own. */
const STUDIO_SECTIONS = [
  { id: "presets", label: "Looks", headingId: "card-studio-presets" },
  { id: "quick", label: "Quick style", headingId: "card-studio-quick" },
  { id: "loader", label: "Loading", headingId: "card-studio-loader" },
  { id: "look", label: "Site look", headingId: "card-studio-look" },
  { id: "layout", label: "Layout", headingId: "card-studio-layout" },
  { id: "effects", label: "Effects", headingId: "card-studio-effects" },
  { id: "motion", label: "Motion", headingId: "card-studio-motion" },
  { id: "shelf3d", label: "Shelf 3D", headingId: "card-studio-shelf-3d" },
  { id: "rail", label: "Card rail", headingId: "card-studio-rail" },
  { id: "stage3d", label: "Stage 3D", headingId: "card-studio-three-3d" },
  { id: "resume", label: "Resume", headingId: "resume-project-presentation-heading" },
  { id: "fine", label: "Fine-tune", selector: ".card-ui-settings" },
];

const STUDIO_SECTION_GROUPS = [
  { id: "design", label: "Design", sectionIds: ["presets", "quick", "look", "layout", "resume", "fine"] },
  { id: "motion-depth", label: "Motion & depth", sectionIds: ["effects", "motion", "shelf3d", "rail", "stage3d"] },
  { id: "loading", label: "Loading", sectionIds: ["loader"] },
].map((group) => ({
  ...group,
  sections: group.sectionIds
    .map((id) => STUDIO_SECTIONS.find((section) => section.id === id))
    .filter(Boolean),
}));

const STUDIO_NAV_FALLBACK_OFFSET = 48;
const STUDIO_PAGE_HEADER_OFFSET = 96;

function studioSectionElement(section, pane) {
  if (!pane) return null;
  if (section.selector) return pane.querySelector(section.selector);
  const heading = document.getElementById(section.headingId);
  return (heading?.closest("section") || heading) ?? null;
}

function studioNavOffset(pane) {
  const nav = pane?.querySelector(".card-studio-nav");
  const pageOffset = pane?.closest(".settings-workbench") ? STUDIO_PAGE_HEADER_OFFSET : 8;
  return nav ? nav.getBoundingClientRect().height + pageOffset : STUDIO_NAV_FALLBACK_OFFSET;
}

export default function CardStudio({
  settings,
  onApply,
  themeMode,
  previewProject,
  previewProjects = [],
  previewCertificates = [],
  copy = {},
  loaderSettings,
  layoutSettings,
  onLayoutApply,
  effectsSettings,
  onEffectsApply,
  motionSettings,
  onMotionApply,
  shelf3dSettings,
  onShelf3dApply,
  featureRailSettings,
  onFeatureRailChange,
  three3dSettings,
  onThree3dApply,
  three3dPalette,
  reducedMotion = false,
  lookSettings,
  onLookApply,
  shelfCollections = [],
  shelfProjects = [],
  resumeProjectLayout,
  onResumeProjectLayoutChange,
  resumeProjectDensity,
  onResumeProjectDensityChange,
  resumeLayoutMode,
  onResumeLayoutModeChange,
  resumeSurface,
  onResumeSurfaceChange,
}) {
  const appliedLoader = loaderSettings || DEFAULT_LOADER_SETTINGS;
  const [draftCardUI, setDraftCardUI] = useState(settings);
  const [draftLoader, setDraftLoader] = useState(appliedLoader);
  const [announcement, setAnnouncement] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const appliedCardRef = useRef(settings);
  const appliedLoaderRef = useRef(appliedLoader);
  const controlsRef = useRef(null);
  const [activeSection, setActiveSection] = useState(STUDIO_SECTIONS[0].id);
  const [studioPreviews, setStudioPreviews] = useState({});
  const cardDirty = !sameCardSettings(draftCardUI, settings);
  const loaderDirty = !sameCardSettings(draftLoader, appliedLoader);
  const dirty = cardDirty || loaderDirty;
  const activePresetId = getActiveCardPresetId(draftCardUI);
  const activePreset = CARD_STYLE_PRESETS.find((preset) => preset.id === activePresetId) || null;
  /* Two panels draw whole project cards for their previews, and they are the expensive half of a
     fine-tune drag: thirty-odd milliseconds of commit per dial tick, most of it in thumbnails that
     are not the thing being dragged. They follow the dial one frame behind instead, so the row under
     the pointer and the live sample stay instant. */
  const previewCardUI = useDeferredValue(draftCardUI);
  const updateStudioPreview = useCallback((sectionId, preview) => {
    setStudioPreviews((current) => ({ ...current, [sectionId]: preview }));
  }, []);
  const appliedCopy = copy.applied || "{name} style applied";
  const loader = draftLoader;
  const dialogProjects = previewProjects.length
    ? previewProjects
    : previewProject
      ? [previewProject]
      : [];

  useEffect(() => {
    const cardChanged = !sameCardSettings(appliedCardRef.current, settings);
    const loaderChanged = !sameCardSettings(appliedLoaderRef.current, appliedLoader);
    if (!cardChanged && !loaderChanged) return;
    if (sameCardSettings(draftCardUI, appliedCardRef.current)) setDraftCardUI(settings);
    if (sameCardSettings(draftLoader, appliedLoaderRef.current)) setDraftLoader(appliedLoader);
    appliedCardRef.current = settings;
    appliedLoaderRef.current = appliedLoader;
  }, [settings, appliedLoader, draftCardUI, draftLoader]);

  /* Which section the viewport is currently showing. Observed rather than measured on scroll:
     the column is tall enough that a scroll handler would run layout on every frame of a flick.
     Of the panels crossing the band, the one whose top edge sits nearest the line under the chip
     row wins; sorting by the band instead highlighted the tall panel before the one asked for.
     Re-attached when the pane resizes so its active-section measure follows the responsive layout. */
  useEffect(() => {
    const pane = controlsRef.current;
    if (!pane || typeof IntersectionObserver === "undefined") return undefined;
    let observer = null;
    const crossing = new Set();
    const attach = () => {
      const sections = STUDIO_SECTIONS
        .map((section) => studioSectionElement(section, pane))
        .filter(Boolean);
      crossing.clear();
      observer?.disconnect();
      observer = new IntersectionObserver((entries) => {
        const navOffset = studioNavOffset(pane);
        let line = navOffset;
        entries.forEach((entry) => {
          if (entry.isIntersecting) crossing.add(entry.target);
          else crossing.delete(entry.target);
          if (entry.rootBounds) line = entry.rootBounds.top + navOffset;
        });
        let nearest = null;
        let nearestGap = Number.POSITIVE_INFINITY;
        crossing.forEach((element) => {
          const gap = Math.abs(element.getBoundingClientRect().top - line);
          if (gap < nearestGap) {
            nearestGap = gap;
            nearest = element;
          }
        });
        if (!nearest) return;
        const match = STUDIO_SECTIONS.find((section) => studioSectionElement(section, pane) === nearest);
        if (match) setActiveSection(match.id);
      }, { rootMargin: "-24% 0px -60% 0px", threshold: 0 });
      sections.forEach((el) => observer.observe(el));
    };
    attach();
    let resize;
    if (typeof ResizeObserver !== "undefined") {
      resize = new ResizeObserver(attach);
      resize.observe(pane);
    }
    return () => {
      resize?.disconnect();
      observer?.disconnect();
    };
  }, []);

  const focusSection = (section) => {
    const pane = controlsRef.current;
    const target = studioSectionElement(section, pane);
    if (!pane || !target) return;
    setActiveSection(section.id);
    window.scrollTo({
      top: window.scrollY + target.getBoundingClientRect().top - studioNavOffset(pane),
      behavior: "instant",
    });
  };

  /* Stable because every fine-tune row is memoised against it: a new closure per render would make
     all thirty rows look changed on each dial tick, which is the cost this whole pass removes. */
  const updateDraftCardUI = useCallback((patch) => {
    setDraftCardUI((current) => normalizeCardUISettings({ ...current, ...patch }));
  }, []);
  const updateDraftLoader = (patch) => {
    setDraftLoader((current) => normalizeLoaderSettings({ ...current, ...patch }));
  };
  const applyPreset = (preset) => {
    setDraftCardUI(normalizeCardUISettings({ ...preset.settings }));
    setAnnouncement(`${appliedCopy.replace("{name}", preset.label)}. ${copy.applyHint || "Choose Apply to keep it."}`);
  };
  const applyQuick = (control, option) => {
    updateDraftCardUI(option.patch);
    setAnnouncement(`${control.label}: ${option.label}. ${copy.applyHint || "Choose Apply to keep it."}`);
  };
  const resetDraft = () => {
    setDraftCardUI({ ...DEFAULT_CARD_UI_SETTINGS });
    setDraftLoader({ ...DEFAULT_LOADER_SETTINGS });
    setAnnouncement(copy.previewDefaults || "Default style loaded in the preview. Choose Apply to keep it.");
  };
  const cancelDraft = () => {
    setDraftCardUI(settings);
    setDraftLoader(appliedLoader);
    setAnnouncement(copy.cancelAnnouncement || "Preview changes discarded.");
  };
  const applyDraft = () => {
    if (!dirty) return;
    const nextCardUI = normalizeCardUISettings(draftCardUI);
    const nextLoader = normalizeLoaderSettings(draftLoader);
    setDraftCardUI(nextCardUI);
    setDraftLoader(nextLoader);
    appliedCardRef.current = nextCardUI;
    appliedLoaderRef.current = nextLoader;
    onApply(nextCardUI, nextLoader);
    setAnnouncement(copy.applyAnnouncement || "Card and loading styles applied.");
  };
  const openPreview = () => {
    setPreviewOpen(true);
    setAnnouncement(copy.previewOpened || "Layout preview opened. The live portfolio is unchanged.");
  };
  const closePreview = () => setPreviewOpen(false);
  const applyFromPreview = () => {
    applyDraft();
    setPreviewOpen(false);
  };
  const discardFromPreview = () => {
    cancelDraft();
    setPreviewOpen(false);
  };

  const activeSectionDetails = STUDIO_SECTIONS.find((section) => section.id === activeSection);
  const activeSectionPreview = studioPreviews[activeSection];
  const usesCardPreview = ["presets", "quick", "fine"].includes(activeSection);
  const previewIsDirty = activeSectionPreview?.dirty ?? (
    usesCardPreview ? cardDirty : activeSection === "loader" ? loaderDirty : false
  );
  const previewStatus = previewIsDirty
    ? (copy.previewDirty || "Unsaved draft")
    : activeSection === "rail"
      ? "Updates as you edit"
      : (copy.previewClean || "Applied design");
  const previewNote = activeSection === "rail"
    ? "Rail settings apply immediately."
    : previewIsDirty
      ? "This draft is isolated. Apply the section settings to keep it."
      : "This preview follows the selected section and its current settings.";
  const previewContent = usesCardPreview ? (
    <div
      className={`card-studio-preview-stage${draftCardUI.cardLayout === "depth" ? " is-depth" : ""}`}
      style={getCardStyleVariables(draftCardUI)}
      data-card-layout={draftCardUI.cardLayout}
    >
      {previewProject
        ? <ProjectCard project={previewProject} cardUI={draftCardUI} preview />
        : <p className="card-studio-preview-empty">Cards appear here once the catalog is ready.</p>}
    </div>
  ) : activeSection === "loader" ? (
    <div className="settings-live-loader" aria-hidden="true">
      <span className="loader-studio-sample-label">{copy.loaderSample || "Live sample"}</span>
      <LoadSpinner settings={draftLoader} label={copy.loaderSampleLabel || "Loading your content"} size="lg" />
      {!draftLoader.enabled && !draftLoader.labels && (
        <span className="loader-studio-off">{copy.loaderOff || "Indicators are off"}</span>
      )}
    </div>
  ) : activeSection === "resume" ? (
    <div
      className="settings-resume-preview"
      data-section-layout={resumeLayoutMode}
      data-project-layout={resumeProjectLayout}
      data-density={resumeProjectDensity}
      data-surface={resumeSurface}
    >
      <header>
        <span>Resume preview</span>
        <strong>{resumeLayoutMode} sections · {resumeProjectLayout} projects</strong>
      </header>
      <div className="settings-resume-preview-sections">
        <article><span>01</span><strong>Experience</strong><small>Product and frontend engineering</small></article>
        <article><span>02</span><strong>Education</strong><small>Computer science · 2022–2026</small></article>
        <article><span>03</span><strong>Selected projects</strong><small>{resumeProjectDensity} · {resumeSurface} surface</small></article>
      </div>
      <div className="settings-resume-preview-projects">
        <article><span>Build 01</span><strong>Responsive portfolio</strong><small>React · CSS · accessibility</small></article>
        <article><span>Build 02</span><strong>Python practice</strong><small>Python · Pyodide · browser</small></article>
      </div>
    </div>
  ) : (
    activeSectionPreview?.content || (
      <div
        className={`card-studio-preview-stage${draftCardUI.cardLayout === "depth" ? " is-depth" : ""}`}
        style={getCardStyleVariables(draftCardUI)}
        data-card-layout={draftCardUI.cardLayout}
      >
        {previewProject
          ? <ProjectCard project={previewProject} cardUI={draftCardUI} preview />
          : <p className="card-studio-preview-empty">Preview updates when this section is ready.</p>}
      </div>
    )
  );

  return (
    <div className="card-studio">
      <div className="card-studio-intro">
        <p>{copy.description || "Preview a look on a real card, then Apply to keep it everywhere."}</p>
        <span className="card-studio-scope"><ProfileIcon name="sliders" /> {copy.scope || "Global card style"}</span>
      </div>

      {/* Keep the full controls in the document flow. The preview rail sticks beside them on wide
          screens and moves above them when the workbench narrows. */}
      <div className="card-studio-panes">
        <div className="card-studio-controls" ref={controlsRef}>
          <nav className="card-studio-nav" aria-label="Studio sections">
            {STUDIO_SECTION_GROUPS.map((group) => (
              <div className="card-studio-nav-group" key={group.id}>
                <span className="card-studio-nav-group-label">{group.label}</span>
                <div className="card-studio-nav-group-chips">
                  {group.sections.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      className="card-studio-nav-chip"
                      aria-current={activeSection === section.id ? "true" : undefined}
                      onClick={() => focusSection(section)}
                    >
                      {section.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <section className="card-studio-block card-studio-presets-block" aria-labelledby="card-studio-presets">
            <div className="card-studio-block-head">
              <h3 id="card-studio-presets">{copy.presetsLabel || "Curated looks"}</h3>
              <span>{copy.presetsHint || "Complete styles you can adjust"}</span>
            </div>
            <div className="card-studio-presets" role="group" aria-label={copy.presetsLabel || "Curated looks"}>
              {CARD_STYLE_PRESETS.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={`card-studio-preset${active ? " is-active" : ""}`}
                    aria-pressed={active}
                    onClick={() => applyPreset(preset)}
                  >
                    <span className={`card-studio-swatch is-${preset.id}`} aria-hidden="true"><span /><span /></span>
                    <span className="card-studio-preset-copy">
                      <strong>{preset.label}</strong>
                      <small>{preset.note}</small>
                    </span>
                    {active && <span className="card-studio-preset-check" aria-hidden="true"><ProfileIcon name="check" /></span>}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card-studio-block card-studio-quick-block" aria-labelledby="card-studio-quick">
            <div className="card-studio-block-head">
              <h3 id="card-studio-quick">{copy.quickLabel || "Quick style"}</h3>
              <span>{copy.quickHint || "Common adjustments, one tap away"}</span>
            </div>
            <div className="card-studio-quick">
              {CARD_QUICK_CONTROLS.map((control) => {
                const activeValue = control.getActive(draftCardUI);
                return (
                  <div className="card-studio-quick-row" key={control.id}>
                    <span className="card-studio-quick-label">{control.label}</span>
                    <div className="card-studio-segments" role="group" aria-label={control.label}>
                      {control.options.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          className="card-studio-segment"
                          aria-pressed={activeValue === option.value}
                          onClick={() => applyQuick(control, option)}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card-studio-block card-studio-loader-block" aria-labelledby="card-studio-loader">
            <div className="card-studio-block-head">
              <h3 id="card-studio-loader">{copy.loaderLabel || "Loading indicators"}</h3>
              <span>{copy.loaderHint || "Previewed before Apply"}</span>
            </div>
            <div className="loader-studio">
              <div className="loader-studio-controls">
                <div className="card-studio-quick-row">
                  <span className="card-studio-quick-label">Display</span>
                  <div className="card-studio-segments" role="group" aria-label="Loading indicator display">
                    <button
                      type="button"
                      className="card-studio-segment"
                      aria-pressed={loader.enabled}
                      onClick={() => updateDraftLoader({ enabled: true })}
                    >
                      On
                    </button>
                    <button
                      type="button"
                      className="card-studio-segment"
                      aria-pressed={!loader.enabled}
                      onClick={() => updateDraftLoader({ enabled: false })}
                    >
                      Off
                    </button>
                  </div>
                </div>
                <div className="card-studio-quick-row">
                  <span className="card-studio-quick-label">Style</span>
                  <div className="card-studio-segments" role="group" aria-label="Loading indicator style">
                    {[["ring", "Ring"], ["dots", "Dots"], ["bar", "Bar"]].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className="card-studio-segment"
                        aria-pressed={loader.style === value}
                        onClick={() => updateDraftLoader({ style: value })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="card-studio-quick-row">
                  <span className="card-studio-quick-label">Speed</span>
                  <div className="card-studio-segments" role="group" aria-label="Loading indicator speed">
                    {[["calm", "Calm"], ["normal", "Normal"], ["fast", "Fast"]].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className="card-studio-segment"
                        aria-pressed={loader.speed === value}
                        onClick={() => updateDraftLoader({ speed: value })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="card-ui-toggle" htmlFor="card-ui-loader-labels">
                  <input
                    id="card-ui-loader-labels"
                    type="checkbox"
                    checked={loader.labels}
                    onChange={(event) => updateDraftLoader({ labels: event.target.checked })}
                  />
                  <span>{copy.loaderText || "Show loading text"}</span>
                </label>
              </div>
              <div className="loader-studio-sample" aria-hidden="true">
                <span className="loader-studio-sample-label">{copy.loaderSample || "Live sample"}</span>
                <LoadSpinner settings={loader} label={copy.loaderSampleLabel || "Loading your content"} size="lg" />
                {!loader.enabled && !loader.labels && (
                  <span className="loader-studio-off">{copy.loaderOff || "Indicators are off"}</span>
                )}
              </div>
            </div>
          </section>

          <SiteLookStudio
            settings={lookSettings}
            onApply={onLookApply}
            onPreviewChange={updateStudioPreview}
          />

          <LayoutStudio
            settings={layoutSettings}
            onApply={onLayoutApply}
            previewProject={previewProject}
            previewProjects={previewProjects}
            previewCertificates={previewCertificates}
            cardUI={previewCardUI}
            collections={shelfCollections}
            onPreviewChange={updateStudioPreview}
          />

          <section className="card-studio-block" aria-labelledby="resume-project-presentation-heading">
            <div className="card-studio-block-head">
              <h3 id="resume-project-presentation-heading">Resume presentation</h3>
              <span>Applies across /resume</span>
            </div>
            <div className="card-studio-quick">
              <div className="card-studio-quick-row">
                <span className="card-studio-quick-label">Sections</span>
                <div className="card-studio-segments resume-studio-segments" role="group" aria-label="Resume section layout">
                  {[
                    ["cards", "Cards", "grid_view"],
                    ["tree", "Tree", "account_tree"],
                    ["horizontal", "Horizontal", "view_carousel"],
                  ].map(([value, label, icon]) => (
                    <button
                      key={value}
                      type="button"
                      className="card-studio-segment"
                      aria-pressed={resumeLayoutMode === value}
                      onClick={() => onResumeLayoutModeChange?.(value)}
                    >
                      <MaterialSymbol name={icon} /> {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="card-studio-quick-row">
                <span className="card-studio-quick-label">Background</span>
                <div className="card-studio-segments resume-studio-segments" role="group" aria-label="Resume card background">
                  {[
                    ["theme", "Theme", "palette"],
                    ["soft", "Soft", "blur_on"],
                    ["glass", "Glass", "layers"],
                    ["contrast", "Tint", "contrast"],
                  ].map(([value, label, icon]) => (
                    <button
                      key={value}
                      type="button"
                      className="card-studio-segment"
                      aria-pressed={resumeSurface === value}
                      onClick={() => onResumeSurfaceChange?.(value)}
                    >
                      <MaterialSymbol name={icon} /> {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="card-studio-quick-row">
                <span className="card-studio-quick-label">Layout</span>
                <div className="card-studio-segments resume-studio-segments" role="group" aria-label="Resume project layout">
                  {[
                    ["cards", "Cards", "grid_view"],
                    ["tree", "Tree", "account_tree"],
                    ["list", "List", "view_list"],
                  ].map(([value, label, icon]) => (
                    <button
                      key={value}
                      type="button"
                      className="card-studio-segment"
                      aria-pressed={resumeProjectLayout === value}
                      onClick={() => onResumeProjectLayoutChange?.(value)}
                    >
                      <MaterialSymbol name={icon} /> {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="card-studio-quick-row">
                <span className="card-studio-quick-label">Density</span>
                <div className="card-studio-segments resume-studio-segments" role="group" aria-label="Resume project density">
                  {[
                    ["comfortable", "Comfortable", "density_medium"],
                    ["compact", "Compact", "density_small"],
                  ].map(([value, label, icon]) => (
                    <button
                      key={value}
                      type="button"
                      className="card-studio-segment"
                      aria-pressed={resumeProjectDensity === value}
                      onClick={() => onResumeProjectDensityChange?.(value)}
                    >
                      <MaterialSymbol name={icon} /> {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <CardEffectsStudio
            settings={effectsSettings}
            onApply={onEffectsApply}
            cardUI={previewCardUI}
            previewProject={previewProject}
            previewProjects={previewProjects}
            previewCertificates={previewCertificates}
            onPreviewChange={updateStudioPreview}
          />

          <CardMotionStudio
            settings={motionSettings}
            onApply={onMotionApply}
            collections={shelfCollections}
            projects={shelfProjects}
            shelf3d={shelf3dSettings}
            onPreviewChange={updateStudioPreview}
          />

          <Shelf3DStudio
            settings={shelf3dSettings}
            onApply={onShelf3dApply}
            collections={shelfCollections}
            projects={shelfProjects}
            motion={motionSettings}
            onPreviewChange={updateStudioPreview}
          />

          <FeatureRailStudio
            settings={featureRailSettings}
            onChange={onFeatureRailChange}
            onPreviewChange={updateStudioPreview}
            projects={previewProjects}
            cardUI={previewCardUI}
            fx={effectsSettings}
          />

          <Three3DStudio
            settings={three3dSettings}
            onApply={onThree3dApply}
            onPreviewChange={updateStudioPreview}
            previewInRail={activeSection === "stage3d"}
            projects={shelfProjects}
            palette={three3dPalette}
            reducedMotion={reducedMotion}
          />

          <CardUISettings settings={draftCardUI} onChange={updateDraftCardUI} themeMode={themeMode} />
        </div>

        <aside className="card-studio-rail" aria-label="Live preview">
          <section className="card-studio-block card-studio-preview-block" aria-labelledby="card-studio-preview">
            <div className="card-studio-block-head">
              <h3 id="card-studio-preview">{copy.previewLabel || "Live preview"}</h3>
              <span className={`card-studio-preview-hint${dirty ? " is-dirty" : ""}`}>
                <i aria-hidden="true" /> {activeSectionDetails?.label || "Style"} · {previewStatus}
              </span>
            </div>
            <div className="card-studio-preview">
              <div
                className={`card-studio-context-stage is-${activeSection}`}
                style={getCardStyleVariables(draftCardUI)}
                key={activeSection}
              >
                {previewContent}
              </div>
              <p className="card-studio-preview-note">
                {usesCardPreview
                  ? (copy.previewHint || "Hover the sample to test motion. Open Preview to see the layout across real projects. Only Apply changes the live portfolio.")
                  : previewNote}
              </p>
            </div>
          </section>
        </aside>
      </div>

      <div className="card-studio-actions">
        <div className="card-studio-actions-status">
          <span className={`card-studio-actions-dot${dirty ? " is-dirty" : ""}`} aria-hidden="true" />
          <span>{dirty ? (copy.unsaved || "Unsaved preview") : (copy.saved || "All changes applied")}</span>
        </div>
        <div className="card-studio-actions-buttons">
          <button type="button" className="card-studio-action is-preview" onClick={openPreview} disabled={!dialogProjects.length}>
            <ProfileIcon name="eye" /> {copy.previewAction || "Preview"}
          </button>
          <button type="button" className="card-studio-action is-reset" onClick={resetDraft}>
            {copy.resetDefault || "Reset to default"}
          </button>
          <button type="button" className="card-studio-action is-cancel" onClick={cancelDraft}>
            {copy.cancel || "Cancel"}
          </button>
          <button type="button" className="card-studio-action is-apply" onClick={applyDraft} disabled={!dirty}>
            <ProfileIcon name="check" /> {copy.apply || "Apply"}
          </button>
        </div>
      </div>
      <p className="visually-hidden" role="status" aria-live="polite">{announcement}</p>
      <CardPreviewDialog
        open={previewOpen}
        cardUI={draftCardUI}
        effects={effectsSettings}
        preset={{
          label: activePreset ? activePreset.label : (copy.previewCustomLabel || "Custom"),
          note: activePreset ? activePreset.note : (copy.previewCustomNote || "Your adjusted card style"),
          motion: activePreset ? activePreset.motion : (copy.previewMotion || "Hover to preview motion"),
        }}
        projects={dialogProjects}
        copy={copy}
        dirty={dirty}
        onClose={closePreview}
        onApply={applyFromPreview}
        onDiscard={discardFromPreview}
      />
    </div>
  );
}
