// Complete designs, one tap each. A world sets only these three groups, so card and layout choices
// made elsewhere in Settings stay as they are.
import siteDesign from "../data/design.json";
import { ANIMATION_IDS } from "./experience";

const allBut = (...keep) => ANIMATION_IDS.filter((id) => !keep.includes(id));

export const DESIGN_WORLDS = [
  // The same design as src/data/design.json, so the one visitors start with can be picked again.
  {
    id: "project-lights",
    label: "Project lights",
    note: "One light for every project. Together they write your name",
    experience: siteDesign.experience,
    look: siteDesign.look,
    three3d: siteDesign.three3d,
  },
  {
    id: "red-door",
    label: "Red door",
    note: "Red light on black. The same lights, a warmer room",
    experience: { ...siteDesign.experience, palette: "ember", type: "accent", glow: 80 },
    look: siteDesign.look,
    three3d: siteDesign.three3d,
  },
  {
    id: "orbit-studio",
    label: "Particle orb",
    note: "Violet light, a ball of points that turns into each skill",
    experience: { ...siteDesign.experience, hero: "orb", lights: "off" },
    look: siteDesign.look,
    three3d: siteDesign.three3d,
  },
  {
    id: "light-stream",
    label: "Light stream",
    note: "Lime strands flowing down the page, a live diagram of my apps",
    experience: { palette: "voltage", hero: "flow", lights: "off", light: "none", type: "accent", reveal: "rise", corners: 14, glass: 80, glow: 80, grain: 20, page: "wipe" },
    look: { background: "none", heroText: "mask" },
    three3d: { style: "ribbon", brightness: 90 },
  },
  {
    id: "signature",
    label: "Signature",
    note: "Amber on deep teal, a particle shape that changes with each section",
    experience: {},
    look: {},
    three3d: { style: "sculpture" },
  },
  {
    id: "deep-space",
    label: "Deep space",
    note: "Ice blue, linked stars, a turning ring of layers",
    experience: { palette: "glacier", hero: "ring", lights: "off", reveal: "swing", glow: 70, corners: 28 },
    look: { background: "stardust", heroText: "focus" },
    three3d: { style: "constellation", brightness: 80, count: 480 },
  },
  {
    id: "neon-city",
    label: "Neon city",
    note: "Violet and cyan, strong glow, everything at full travel",
    experience: { palette: "ultraviolet", motion: "max", hero: "deck", lights: "off", tilt: 12, glow: 100, page: "slide" },
    look: { background: "grid", heroText: "neon" },
    three3d: { style: "ripple", brightness: 65 },
  },
  {
    id: "glass-lab",
    label: "Glass lab",
    note: "Clear glass panels over a twisting knot",
    experience: { palette: "emerald", form: "knot", glass: 100, corners: 34, reveal: "unfold", grain: 0 },
    look: { background: "aurora", heroText: "rise" },
    three3d: { style: "sculpture", brightness: 90 },
  },
  {
    id: "engineer",
    label: "Engineer",
    note: "Blueprint lines, square corners, code lettering",
    experience: { palette: "citrus", type: "mono", corners: 2, reveal: "rise", tilt: 3, glass: 30, glow: 20, form: "layers" },
    look: { background: "blueprint", heroText: "slide" },
    three3d: { style: "sculpture", brightness: 70 },
  },
  {
    id: "sunset",
    label: "Sunset",
    note: "Coral and gold, spiralling points, wipe transitions",
    experience: { palette: "coral", hero: "ring", lights: "off", page: "wipe", form: "orbit", glow: 80 },
    look: { background: "beams", heroText: "cascade" },
    three3d: { style: "vortex", brightness: 60 },
  },
  {
    id: "gallery",
    label: "Gallery",
    note: "Champagne on black, serif titles, calm motion",
    experience: { palette: "champagne", motion: "calm", type: "editorial", corners: 6, space: "roomy", tilt: 3, glow: 25, page: "fade" },
    look: { background: "none", heroText: "mask" },
    three3d: { style: "sculpture", brightness: 40 },
  },
  {
    id: "first",
    label: "First design",
    note: "Your site as it began: project shelves on top, certificates as cards",
    experience: { palette: "classic", hero: "shelves", results: "cards", lights: "off", game: "off", light: "none", type: "clean", motion: "calm", grain: 0, off: ["typewriter", "gradient-text", "kinetic", "parallax", "sticky"] },
    look: {},
    three3d: { style: "off" },
  },
  {
    id: "essential",
    label: "Essential",
    note: "Only hover, fades and reveals. The lightest on battery",
    experience: { motion: "calm", lights: "off", game: "off", off: allBut("hover", "fade", "reveal", "micro", "modal", "accordion", "toast"), grain: 0 },
    look: { background: "none", heroText: "static" },
    three3d: { style: "off" },
  },
];
