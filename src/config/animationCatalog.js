// What the settings page says about each animation type. The ids are config/experience.js's.
export const ANIMATION_CATALOG = [
  {
    id: "basic",
    label: "Basic",
    items: [
      { id: "hover", label: "Hover", where: "Cards tilt and light up under the pointer" },
      { id: "fade", label: "Fade in / out", where: "Text and notes fade in" },
      { id: "slide", label: "Slide", where: "Experience entries slide in from the side" },
      { id: "zoom", label: "Scale / zoom", where: "The contact card grows into place" },
      { id: "rotate", label: "Rotate", where: "The rings behind the layer stack" },
      { id: "float", label: "Floating", where: "The hero drifts slowly" },
    ],
  },
  {
    id: "scroll",
    label: "Scroll",
    items: [
      { id: "reveal", label: "Scroll reveal", where: "Skill cards and panels enter in 3D" },
      { id: "parallax", label: "Parallax", where: "The hero moves at different speeds as you scroll" },
      { id: "sticky", label: "Sticky / pinned", where: "The app layers and projects pin while you scroll" },
      { id: "progress", label: "Scroll progress", where: "A bar at the top of every page" },
    ],
  },
  {
    id: "text",
    label: "Text",
    items: [
      { id: "typewriter", label: "Typewriter", where: "The line under your name" },
      { id: "kinetic", label: "Kinetic typography", where: "Your large name and the moving skills band" },
      { id: "split", label: "Text reveal / split text", where: "Section headings, word by word" },
      { id: "gradient-text", label: "Gradient text", where: "Your last name in the hero" },
    ],
  },
  {
    id: "interaction",
    label: "Interaction",
    items: [
      { id: "micro", label: "Micro-interactions", where: "Buttons, chips and links respond" },
      { id: "modal", label: "Modal / popup", where: "\"How it works\" on each project" },
      { id: "accordion", label: "Accordion", where: "More on GitHub, and these settings" },
      { id: "toast", label: "Toast / notification", where: "Copying your email, saving a design" },
    ],
  },
  {
    id: "advanced",
    label: "Advanced",
    items: [
      { id: "timeline", label: "Timeline", where: "The opening, the hero entrance and the counters" },
      { id: "morph", label: "Morphing", where: "The 3D shape changes with each section" },
      { id: "three-d", label: "3D", where: "Hero shapes and skills globe" },
      { id: "particle", label: "Particles", where: "The project lights, and sparks where you tap" },
      { id: "webgl", label: "WebGL / Three.js", where: "The live 3D scene behind the page" },
      { id: "lottie", label: "Lottie", where: "The message drawing in Contact" },
    ],
  },
  {
    id: "background",
    label: "Background and effects",
    items: [
      { id: "gradient-bg", label: "Animated gradient", where: "Slow colour behind the page" },
      { id: "glow", label: "Glow / neon", where: "The orb, the active layer and the main button" },
      { id: "grain", label: "Noise / grain", where: "A fine film texture" },
      { id: "wipe", label: "Mask / wipe", where: "Course results wipe into view" },
    ],
  },
  {
    id: "page",
    label: "Page transitions",
    items: [
      { id: "page", label: "Page transition", where: "Moving between pages" },
      { id: "shared", label: "Shared element", where: "A certificate or project title carries over" },
    ],
  },
];
