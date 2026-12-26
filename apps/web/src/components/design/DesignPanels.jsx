import { startTransition } from "react";
import { ANIMATION_CATALOG } from "../../config/animationCatalog";
import { DESIGN_WORLDS } from "../../config/designWorlds";
import { ANIMATION_IDS, COLOR_KEYS, DEFAULT_EXPERIENCE, MOTION_LEVELS, PALETTES, RANGES } from "../../config/experience";
import { BACKGROUND_PATTERNS, HERO_TEXT_STYLES } from "../../config/siteLook";
import { THREE_3D_LIMITS, THREE_3D_STYLE_OPTIONS } from "../../config/three3d";
import { PORTFOLIO } from "../../data/portfolio";
import { Group, Segments, Slider, Switch } from "@portfolio/ui/controls";
import HeroSketch from "./HeroSketch";

const options = (labels) => Object.entries(labels).map(([id, label]) => ({ id, label }));

const HEROES = options({ lights: "Project lights", orb: "Particle orb", flow: "App diagram", stack: "Stack", ring: "Turning ring", deck: "Fanned deck", shelves: "Project shelves" });
const LIGHT_PAGES = options({ pages: "Every page", home: "Home page only", off: "Off" });
const GAME = options({ on: "Show", off: "Hide" });
const RESULTS = options({ scores: "Scores", cards: "Cards" });
const REVEALS = options({ stand: "Stand up", swing: "Swing in", rise: "Rise", unfold: "Unfold" });
const POINTERS = options({ glow: "Soft light", ring: "Ring", none: "None" });
const PAGES = options({ depth: "Depth", slide: "Slide", wipe: "Wipe", fade: "Fade" });
const LIGHTS = options({ beam: "Beam", pools: "Soft colour", none: "None" });
const TYPES = options({ signature: "Signature", duo: "Light and bold", accent: "Serif accent", editorial: "Editorial", mono: "Code", clean: "Clean" });
const SPACES = options({ compact: "Compact", regular: "Regular", roomy: "Roomy" });
const FORMS = options({
  auto: "Change by section", halo: "Ring", sphere: "Ball", core: "Planet", layers: "Layers", wave: "Wave", knot: "Knot", helix: "Helix", orbit: "Orbit",
  brackets: "Code", cube: "Cube", bubble: "Chat", database: "Database", infinity: "Loop", chart: "Chart",
});
const LEVELS = options(Object.fromEntries(Object.entries(MOTION_LEVELS).map(([id, level]) => [id, level.label])));
const MORE_MOTION = options({ effects: "3D cards", motion: "Shelf motion", shelf3d: "3D shelf", rail: "Card slider", stage3d: "3D background" });
const COLOR_LABELS = { primary: "Main", secondary: "Second", accent: "Accent", background: "Background" };

const INITIALS = [PORTFOLIO.hero.name.map((word) => word[0]).join("")];

function Worlds({ mode, onApply }) {
  return (
    <div className="design-worlds">
      {DESIGN_WORLDS.map((world) => {
        const colors = PALETTES[world.experience.palette || "signature"][mode];
        return (
          <button
            key={world.id}
            type="button"
            style={{ "--a": colors.primary, "--b": colors.secondary, "--c": colors.accent, "--d": colors.background }}
            onClick={() => startTransition(() => onApply({ experience: world.experience, look: world.look, three3d: world.three3d }))}
          >
            <span className="design-world-art"><HeroSketch hero={world.experience.hero || DEFAULT_EXPERIENCE.hero} words={INITIALS} count={64} /></span>
            <strong>{world.label}</strong>
            <small>{world.note}</small>
          </button>
        );
      })}
    </div>
  );
}

function Palettes({ experience, mode, current, onChange }) {
  const setColor = (key, value) => {
    // Start a custom palette from the one on screen, so changing one colour changes only that colour.
    const base = experience.palette === "custom" ? experience.colors : current;
    onChange({ palette: "custom", colors: { ...base, [key]: value } });
  };
  return (
    <>
      <fieldset className="design-row">
        <legend>Palette</legend>
        <div className="design-palettes">
          {Object.entries(PALETTES).map(([id, palette]) => (
            <button key={id} type="button" aria-pressed={experience.palette === id} onClick={() => startTransition(() => onChange({ palette: id }))}>
              <span aria-hidden="true">
                {COLOR_KEYS.map((key) => <i key={key} style={{ background: palette[mode][key] }} />)}
              </span>
              {palette.label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="design-row">
        <legend>Your own colours</legend>
        <div className="design-colors">
          {COLOR_KEYS.map((key) => (
            <label key={key}>
              <input type="color" value={current[key]} onChange={(event) => setColor(key, event.target.value)} />
              {COLOR_LABELS[key]}
            </label>
          ))}
        </div>
        <p className="design-hint">A colour that would make text hard to read is adjusted for you.</p>
      </fieldset>
    </>
  );
}

function Animations({ experience, onChange }) {
  const off = new Set(experience.off);
  const setMany = (ids, on) => {
    const next = new Set(off);
    ids.forEach((id) => (on ? next.delete(id) : next.add(id)));
    onChange({ off: [...next] });
  };
  return (
    <>
      <div className="design-actions">
        <button type="button" onClick={() => startTransition(() => setMany(ANIMATION_IDS, true))}>Turn all on</button>
        <button type="button" onClick={() => startTransition(() => setMany(ANIMATION_IDS, false))}>Turn all off</button>
      </div>
      {experience.motion === "off" && <p className="design-hint">Motion is off, so none of these run until you pick another motion level.</p>}
      {ANIMATION_CATALOG.map((group) => {
        const ids = group.items.map((item) => item.id);
        const on = ids.filter((id) => !off.has(id)).length;
        return (
          <Group key={group.id} nested title={group.label} note={`${on} of ${ids.length} on`}>
            {group.items.map((item) => (
              <Switch
                key={item.id}
                label={item.label}
                note={item.where}
                checked={!off.has(item.id)}
                onChange={(value) => setMany([item.id], value)}
              />
            ))}
          </Group>
        );
      })}
    </>
  );
}

// Every control for the site's design. The settings page and the floating panel both use it.
export default function DesignPanels({ settings, onExperience, onThree3d, onLook, onApply, onOpenSection }) {
  const { experience, three3d, look, mode } = settings;
  const set = (key) => (value) => onExperience({ [key]: value });
  const setScene = (key) => (value) => onThree3d({ [key]: value });
  const current = Object.fromEntries(COLOR_KEYS.map((key) => [key, settings[key]]));
  const running = ANIMATION_IDS.length - experience.off.length;
  const range = (key) => RANGES[key];
  const scene = (key) => THREE_3D_LIMITS[key];

  return (
    <div className="design-panels">
      <Group title="Ready-made designs" note="One tap changes everything" open>
        <Worlds mode={mode} onApply={onApply} />
      </Group>

      <Group title="Colours" note={PALETTES[experience.palette]?.label || "Your own"}>
        <Palettes experience={experience} mode={mode} current={current} onChange={onExperience} />
        <Segments label="Light behind the page" options={LIGHTS} value={experience.light} onChange={set("light")} />
        <Segments label="Background pattern" options={BACKGROUND_PATTERNS} value={look.background} onChange={(background) => onLook({ background })} />
      </Group>

      <Group title="3D" note={THREE_3D_STYLE_OPTIONS.find(({ id }) => id === three3d.style)?.label}>
        <Segments label="Scene behind the page" options={THREE_3D_STYLE_OPTIONS} value={three3d.style} onChange={setScene("style")} />
        {three3d.style === "sculpture" && <Segments label="Shape" options={FORMS} value={experience.form} onChange={set("form")} />}
        {three3d.style !== "off" && (
          <div className="design-sliders">
            <Slider label="Brightness" unit="%" value={three3d.brightness} range={scene("brightness")} onChange={setScene("brightness")} />
            <Slider label="Amount" value={three3d.count} range={scene("count")} onChange={setScene("count")} />
            <Slider label="Turning speed" unit="%" value={three3d.speed} range={scene("speed")} onChange={setScene("speed")} />
            <Slider label="Point size" value={three3d.size} range={scene("size")} onChange={setScene("size")} />
          </div>
        )}
        <Segments label="Top of the home page" options={HEROES} value={experience.hero} onChange={set("hero")} />
        <Segments label="One light for each project" options={LIGHT_PAGES} value={experience.lights} onChange={set("lights")} />
        <Segments label="Ball game on the home page" options={GAME} value={experience.game} onChange={set("game")} />
        <Segments label="Certificates on the home page" options={RESULTS} value={experience.results} onChange={set("results")} />
        <Slider label="Card tilt" unit="°" value={experience.tilt} range={range("tilt")} onChange={set("tilt")} />
      </Group>

      <Group title="Motion" note={MOTION_LEVELS[experience.motion].label}>
        <Segments label="How much" options={LEVELS} value={experience.motion} onChange={set("motion")} />
        <Slider label="Speed" unit="%" value={experience.speed} range={range("speed")} onChange={set("speed")} />
        <Segments label="Cards arrive" options={REVEALS} value={experience.reveal} onChange={set("reveal")} />
        <Segments label="Name in the hero" options={HERO_TEXT_STYLES} value={look.heroText} onChange={(heroText) => onLook({ heroText })} />
        <Segments label="Between pages" options={PAGES} value={experience.page} onChange={set("page")} />
        <Segments label="Mouse pointer" options={POINTERS} value={experience.pointer} onChange={set("pointer")} />
        {onOpenSection && (
          <fieldset className="design-row">
            <legend>Cards and shelves have their own motion</legend>
            <div className="design-actions">
              {MORE_MOTION.map(({ id, label }) => (
                <button key={id} type="button" onClick={() => onOpenSection(id)}>{label}</button>
              ))}
            </div>
          </fieldset>
        )}
      </Group>

      <Group title="All 30 animations" note={`${running} of ${ANIMATION_IDS.length} on`}>
        <Animations experience={experience} onChange={onExperience} />
      </Group>

      <Group title="Type and surfaces" note={TYPES.find(({ id }) => id === experience.type).label}>
        <Segments label="Headings" options={TYPES} value={experience.type} onChange={set("type")} />
        <Segments label="Space between sections" options={SPACES} value={experience.space} onChange={set("space")} />
        <div className="design-sliders">
          <Slider label="Text size" unit="%" value={experience.textSize} range={range("textSize")} onChange={set("textSize")} />
          <Slider label="Round corners" unit="px" value={experience.corners} range={range("corners")} onChange={set("corners")} />
          <Slider label="Glass" unit="%" value={experience.glass} range={range("glass")} onChange={set("glass")} />
          <Slider label="Glow" unit="%" value={experience.glow} range={range("glow")} onChange={set("glow")} />
          <Slider label="Film grain" unit="%" value={experience.grain} range={range("grain")} onChange={set("grain")} />
        </div>
      </Group>
    </div>
  );
}
