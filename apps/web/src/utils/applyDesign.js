import { getExperienceAttributes, getExperienceVariables, getSurfaceVariables } from "../config/experience";
import { FEATURE_RAIL_ROOT_VARIABLES, getFeatureRailRootAttributes, getFeatureRailRootVariables } from "../config/featureRail";
import { LAYOUT_AREAS } from "../config/layoutPatterns";
import { getSiteLookVariables } from "../config/siteLook";
import { THREE_3D_ATTRIBUTE_NAMES, THREE_3D_VARIABLE_NAMES, getThree3dAttributes, getThree3dVariables } from "../config/three3d";
import { afterNextPaint, whenIdle } from "@portfolio/ui/motion";
import { applyCardStyleVariables } from "./cardStyle";

const setAttributes = (root, attributes) => Object.entries(attributes).forEach(([name, value]) => root.setAttribute(name, value));

// A value of null takes the property off again.
const setVariables = (root, variables) => Object.entries(variables).forEach(([name, value]) => {
  if (value === null) root.style.removeProperty(name);
  else root.style.setProperty(name, value);
});

const blank = (names) => Object.fromEntries(names.map((name) => [name, null]));

// Every colour on the page changes with the theme. Left to fade, hundreds of elements would be painted again
// on each frame of it, so while data-recolor is there they change at once (experience.css). Taking it off
// makes the browser look at every element again, which can wait until nobody needs it.
let recolored = 0;
function recolorAtOnce(root) {
  recolored += 1;
  const turn = recolored;
  root.dataset.recolor = "";
  afterNextPaint(() => whenIdle(() => {
    if (turn === recolored) delete root.dataset.recolor;
  }));
}

// Puts a resolved design on <html>, where every stylesheet reads it.
export function applyDesign(root, settings, palette) {
  const { mode, reducedMotion, loader, layout, effects, motion, three3d, featureRail, look, experience } = settings;
  if (root.dataset.theme && root.dataset.theme !== mode) recolorAtOnce(root);
  root.style.colorScheme = mode;
  Object.assign(root.dataset, {
    theme: mode,
    animation: settings.animationIntensity,
    reducedMotion: String(reducedMotion),
    animatedBlobs: String(settings.animatedBlobs),
    loaderEnabled: String(loader.enabled),
    loaderStyle: loader.style,
    loaderSpeed: loader.speed,
    loaderLabels: String(loader.labels),
    cardFxEnabled: String(effects.enabled),
    cardFxIntensity: effects.intensity,
    shelfMotion: motion.preset,
    look: look.preset,
    heroText: look.heroText,
    bgPattern: look.background,
    lookGradient: look.gradient,
    lookHeading: look.heading,
    lookTextFx: String(look.textFx),
    logo3d: String(look.logo3d),
    featuredStrip: look.featured,
  });
  LAYOUT_AREAS.forEach(({ id, attribute }) => {
    if (layout[id] === "default") delete root.dataset[attribute];
    else root.dataset[attribute] = layout[id];
  });

  setVariables(root, {
    "--theme-primary": settings.primary,
    "--theme-secondary": settings.secondary,
    "--theme-accent": settings.accent,
    "--theme-background": settings.background,
    "--theme-card-opacity": `${settings.cardOpacity}%`,
    "--theme-border-opacity": `${settings.borderOpacity}%`,
    "--theme-shadow-opacity": `${settings.shadowIntensity}%`,
    ...getSurfaceVariables(palette),
    ...getSiteLookVariables(look),
    ...getExperienceVariables(experience),
    // The slider's numbers and the 3D scene's are only on the page when they differ from the stylesheet's,
    // so what a visitor put back is taken off.
    ...blank(FEATURE_RAIL_ROOT_VARIABLES),
    ...getFeatureRailRootVariables(featureRail),
    ...blank(THREE_3D_VARIABLE_NAMES),
    ...getThree3dVariables(three3d),
  });
  applyCardStyleVariables(root, settings.cardUI);

  THREE_3D_ATTRIBUTE_NAMES.forEach((name) => root.removeAttribute(name));
  setAttributes(root, {
    ...getThree3dAttributes(three3d),
    ...getFeatureRailRootAttributes(featureRail),
    ...getExperienceAttributes(reducedMotion ? { ...experience, motion: "off" } : experience),
  });
}
