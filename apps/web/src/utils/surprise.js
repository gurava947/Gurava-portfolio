import { CHOICES, RANGES } from "../config/experience";
import { BACKGROUND_PATTERNS } from "../config/siteLook";
import { THREE_3D_STYLES } from "../config/three3d";

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const within = ({ min, max, step }) => min + step * Math.floor(Math.random() * ((max - min) / step + 1));

// A random design. Every result is usable: palettes are checked for contrast, and text size and motion stay
// sensible.
export function surprise() {
  const any = (key) => pick(CHOICES[key]);
  return {
    experience: {
      palette: pick(CHOICES.palette.filter((id) => id !== "custom")),
      motion: pick(["full", "max"]),
      hero: any("hero"),
      reveal: any("reveal"),
      pointer: any("pointer"),
      page: any("page"),
      type: any("type"),
      form: any("form"),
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
