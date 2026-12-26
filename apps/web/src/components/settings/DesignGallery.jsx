import { startTransition, useState } from "react";
import Icon from "@portfolio/ui/Icon";
import { showToast } from "@portfolio/ui/toast";
import { DESIGN_GROUPS, completeDesign, pickDesign, withDesign } from "../../config/design";
import { DESIGN_WORLDS } from "../../config/designWorlds";
import { DEFAULT_EXPERIENCE, PALETTES, resolvePalette } from "../../config/experience";
import { PORTFOLIO } from "../../data/portfolio";
import { decodeDesign, designToParam, encodeDesign } from "../../utils/designCode";
import { BUILT_IN, SAVED_LIMIT, readSavedDesigns, writeSavedDesigns } from "../../utils/savedDesigns";
import HeroSketch from "./HeroSketch";

const INITIALS = [PORTFOLIO.hero.name.map((word) => word[0]).join("")];
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

// The top of the home page with this design, as a small drawing.
function DesignArt({ experience = {}, mode }) {
  const palette = resolvePalette(experience, mode) || PALETTES.signature[mode];
  return (
    <span className="settings-design-art" style={{ "--a": palette.primary, "--b": palette.secondary, "--c": palette.accent, "--d": palette.background }}>
      <HeroSketch hero={experience.hero || DEFAULT_EXPERIENCE.hero} words={INITIALS} count={64} />
    </span>
  );
}

async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(done, { tone: "good" });
  } catch {
    showToast("Could not copy. Your browser blocked it.", { tone: "bad" });
  }
}

function ReadyDesigns({ theme }) {
  const { design, apply } = theme;
  return (
    <div className="settings-tiles is-design">
      {DESIGN_WORLDS.map(({ id, label, note, mode, experience, look, three3d }) => {
        const values = { ...(mode ? { mode } : {}), experience, look, three3d };
        const on = same(pickDesign(withDesign(design, values)), design);
        return (
          <button key={id} type="button" className="settings-tile" aria-pressed={on} onClick={() => startTransition(() => apply(values))}>
            <DesignArt experience={experience} mode={mode || design.mode} />
            <strong>{label}</strong>
            <small>{note}</small>
            {on && <Icon name="check" size={16} className="settings-tile-check" />}
          </button>
        );
      })}
    </div>
  );
}

function SavedDesigns({ theme }) {
  const [saved, setSaved] = useState(readSavedDesigns);
  const [name, setName] = useState("");
  const store = (next) => {
    if (!writeSavedDesigns(next)) {
      showToast("Could not save. This browser's storage is full or blocked.", { tone: "bad" });
      return false;
    }
    setSaved(next);
    return true;
  };
  const save = (event) => {
    event.preventDefault();
    const label = name.trim();
    if (!label || !store([{ name: label, design: theme.design }, ...saved.filter((item) => item.name !== label)].slice(0, SAVED_LIMIT))) return;
    setName("");
    showToast(`Saved "${label}"`, { tone: "good" });
  };
  const remove = (item) => {
    if (store(saved.filter((other) => other !== item))) showToast(`Deleted "${item.name}"`, { action: { label: "Undo", run: () => store(saved) } });
  };

  return (
    <section className="settings-group" aria-label="Your designs">
      <header><h3>Your designs</h3><p>{saved.length ? `${saved.length} of ${SAVED_LIMIT} saved in this browser` : "None saved yet. Give the one you see now a name to keep it."}</p></header>
      <form className="settings-form" onSubmit={save}>
        <label>
          Name this design
          <input className="ui-field" value={name} maxLength={40} autoComplete="off" onChange={(event) => setName(event.target.value)} />
        </label>
        <button type="submit" className="ui-button" disabled={!name.trim()}>Save design</button>
      </form>
      {saved.length > 0 && (
        <ul className="settings-saved">
          {saved.map((item) => {
            const design = completeDesign(item.design);
            return (
              <li key={item.name}>
                <DesignArt experience={design.experience} mode={design.mode === "light" ? "light" : "dark"} />
                <strong>{item.name}</strong>
                <button type="button" className="ui-button is-small" aria-label={`Use ${item.name}`} onClick={() => startTransition(() => theme.apply(design))}>Use</button>
                <button type="button" className="ui-button is-small" aria-label={`Delete ${item.name}`} onClick={() => remove(item)}>Delete</button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function ShareDesign({ theme }) {
  const [pasted, setPasted] = useState("");
  const [problem, setProblem] = useState("");
  const use = (event) => {
    event.preventDefault();
    const design = decodeDesign(pasted, DESIGN_GROUPS);
    if (!design) {
      setProblem("That is not a design. Paste the text that Copy design gives you.");
      return;
    }
    setProblem("");
    setPasted("");
    theme.apply(completeDesign(design));
    showToast("The pasted design is on", { action: { label: "Undo", run: theme.undo } });
  };

  return (
    <section className="settings-group" aria-label="Share">
      <header><h3>Share</h3><p>A link opens this page and offers your design. The text is for the site's own files.</p></header>
      <div className="settings-actions">
        <button type="button" className="ui-button" onClick={() => copy(`${window.location.origin}/settings?design=${designToParam(theme.design, BUILT_IN)}`, "Link copied")}><Icon name="link" size={18} />Copy link</button>
        <button type="button" className="ui-button" onClick={() => copy(encodeDesign(theme.design, BUILT_IN), "Design copied")}><Icon name="copy" size={18} />Copy design</button>
      </div>
      <p className="ui-note">To make it the design every visitor sees, paste the copied text into <code>apps/web/src/data/design.json</code>.</p>
      <form className="settings-form is-tall" onSubmit={use}>
        <label>
          Paste a design
          <textarea className="ui-field" rows="3" value={pasted} spellCheck="false" aria-invalid={Boolean(problem)} aria-describedby={problem ? "design-problem" : undefined} onChange={(event) => setPasted(event.target.value)} />
        </label>
        {problem && <p className="ui-error" id="design-problem" role="alert">{problem}</p>}
        <button type="submit" className="ui-button" disabled={!pasted.trim()}>Use this text</button>
      </form>
    </section>
  );
}

export default function DesignGallery({ theme }) {
  return (
    <>
      <section className="settings-group" aria-label="Ready designs">
        <ReadyDesigns theme={theme} />
      </section>
      <SavedDesigns theme={theme} />
      <ShareDesign theme={theme} />
    </>
  );
}
