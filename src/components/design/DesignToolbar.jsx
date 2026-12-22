import { startTransition } from "react";
import { CHOICES, RANGES } from "../../config/experience";
import { BACKGROUND_PATTERNS } from "../../config/siteLook";
import { THREE_3D_STYLES } from "../../config/three3d";
import { pickDesign } from "../../hooks/useTheme";
import { useDesignHistory } from "./useDesignHistory";

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const within = ({ min, max, step }) => min + step * Math.floor(Math.random() * ((max - min) / step + 1));

// Every result is usable: palettes are checked for contrast, and text size and motion stay sensible.
function surprise() {
  const choice = (key) => pick(CHOICES[key]);
  return {
    experience: {
      palette: pick(CHOICES.palette.filter((id) => id !== "custom")),
      motion: pick(["full", "max"]),
      hero: choice("hero"),
      reveal: choice("reveal"),
      pointer: choice("pointer"),
      page: choice("page"),
      type: choice("type"),
      form: choice("form"),
      glass: within(RANGES.glass),
      corners: within(RANGES.corners),
      tilt: within(RANGES.tilt),
      glow: within(RANGES.glow),
    },
    look: { background: pick(BACKGROUND_PATTERNS).id },
    // The sculpture is this site's own scene, so it comes up as often as all the others together.
    three3d: { style: Math.random() < 0.5 ? "sculpture" : pick(THREE_3D_STYLES).id, brightness: 70 },
  };
}

export default function DesignToolbar({ settings, onSettings, onApply, onReset, children }) {
  const history = useDesignHistory(pickDesign(settings), onApply);
  const dark = settings.mode === "dark";
  return (
    <div className="design-toolbar" role="group" aria-label="Design tools">
      <button type="button" onClick={() => startTransition(history.undo)} disabled={!history.canUndo}>Undo</button>
      <button type="button" onClick={() => startTransition(history.redo)} disabled={!history.canRedo}>Redo</button>
      <button type="button" onClick={() => startTransition(() => onApply(surprise()))}>Surprise me</button>
      <button type="button" onClick={() => startTransition(() => onSettings({ mode: dark ? "light" : "dark" }))}>{dark ? "Light" : "Dark"}</button>
      <button type="button" onClick={() => startTransition(onReset)}>Reset</button>
      {children}
    </div>
  );
}
