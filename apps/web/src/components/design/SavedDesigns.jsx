import { useState } from "react";
import { DEFAULT_THEME_SETTINGS, DESIGN_GROUPS, completeDesign, pickDesign } from "../../hooks/useTheme";
import { decodeDesign, designToParam, encodeDesign } from "../../utils/designCode";
import { showToast } from "@portfolio/ui/toast";
import { Group } from "@portfolio/ui/controls";

const STORAGE_KEY = "portfolio-saved-designs";
const LIMIT = 20;
const DEFAULTS = pickDesign(DEFAULT_THEME_SETTINGS);

function readSaved() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((item) => item?.name && item?.design) : [];
  } catch {
    return [];
  }
}

async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(done, { tone: "good" });
  } catch {
    showToast("Could not copy. Your browser blocked it.", { tone: "bad" });
  }
}

export default function SavedDesigns({ settings, onApply }) {
  const [saved, setSaved] = useState(readSaved);
  const [name, setName] = useState("");
  const [pasted, setPasted] = useState("");
  const [problem, setProblem] = useState("");
  const design = pickDesign(settings);

  const store = (next) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaved(next);
      return true;
    } catch {
      showToast("Could not save. This browser's storage is full or blocked.", { tone: "bad" });
      return false;
    }
  };
  const save = (event) => {
    event.preventDefault();
    const label = name.trim();
    if (!label) return;
    const next = [{ name: label, design }, ...saved.filter((item) => item.name !== label)].slice(0, LIMIT);
    if (!store(next)) return;
    setName("");
    showToast(`Saved "${label}"`, { tone: "good" });
  };
  const applyPasted = (event) => {
    event.preventDefault();
    const decoded = decodeDesign(pasted, DESIGN_GROUPS);
    if (!decoded) {
      setProblem("That is not a design. Paste the text that Copy design gives you.");
      return;
    }
    setProblem("");
    setPasted("");
    onApply(completeDesign(decoded));
    showToast("Design applied");
  };

  return (
    <Group title="Save and share" note={saved.length ? `${saved.length} saved` : ""} open>
      <form className="design-form" onSubmit={save}>
        <label htmlFor="design-name">Name this design</label>
        <input id="design-name" value={name} maxLength={40} autoComplete="off" onChange={(event) => setName(event.target.value)} />
        <button type="submit" disabled={!name.trim()}>Save design</button>
      </form>
      {saved.length > 0 && (
        <ul className="design-saved">
          {saved.map((item) => (
            <li key={item.name}>
              <span>{item.name}</span>
              <button type="button" onClick={() => onApply(completeDesign(item.design))} aria-label={`Use ${item.name}`}>Use</button>
              <button type="button" onClick={() => store(saved.filter((other) => other !== item))} aria-label={`Delete ${item.name}`}>Delete</button>
            </li>
          ))}
        </ul>
      )}

      <div className="design-actions">
        <button type="button" onClick={() => copy(`${window.location.origin}/settings?design=${designToParam(design, DEFAULTS)}`, "Link copied")}>Copy link</button>
        <button type="button" onClick={() => copy(encodeDesign(design, DEFAULTS), "Design copied")}>Copy design</button>
      </div>
      <p className="design-hint">
        To make this the design every visitor sees, choose Copy design and paste it into <code>src/data/design.json</code>.
      </p>

      <form className="design-form" onSubmit={applyPasted}>
        <label htmlFor="design-paste">Paste a design</label>
        <textarea id="design-paste" rows="3" value={pasted} spellCheck="false" aria-describedby={problem ? "design-paste-problem" : undefined} onChange={(event) => setPasted(event.target.value)} />
        <button type="submit" disabled={!pasted.trim()}>Apply design</button>
        {problem && <p id="design-paste-problem" role="alert">{problem}</p>}
      </form>
    </Group>
  );
}
