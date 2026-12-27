// What the settings page says about each animation type. The ids are config/experience.js's.
export const ANIMATION_CATALOG = [
  {
    id: "basic",
    label: "Basic",
    items: [
      { id: "hover", label: "Hover", where: "Cards tilt and light up under the pointer" },
      { id: "fade", label: "Fade in / out", where: "Text and notes fade in" },
      { id: "slide", label: "Slide", where: "Experience entries slide in from the side" },
      { id: "zoom", label: "Scale / zoom", where: "The About and contact panels grow into place" },
      { id: "rotate", label: "Rotate", where: "The rings behind the layer stack" },
      { id: "float", label: "Floating", where: "The orb, the layer stack and the result medals drift" },
    ],
  },
  {
    id: "scroll",
    label: "Scroll",
    items: [
      { id: "reveal", label: "Scroll reveal", where: "Panels, skill cards and resume entries arrive as you scroll" },
      { id: "parallax", label: "Parallax", where: "The hero and the dots behind the project cards move at different speeds" },
      { id: "sticky", label: "Sticky / pinned", where: "The app layers and the project cards hold while you scroll" },
      { id: "progress", label: "Scroll progress", where: "The bar at the top, and the line beside the section names" },
    ],
  },
  {
    id: "text",
    label: "Text",
    items: [
      { id: "typewriter", label: "Typewriter", where: "The line under your name" },
      { id: "kinetic", label: "Kinetic typography", where: "Your large name and the moving skills band" },
      { id: "split", label: "Text reveal / split text", where: "Section headings and the About text, word by word" },
      { id: "gradient-text", label: "Gradient text", where: "Your last name in the hero" },
    ],
  },
  {
    id: "interaction",
    label: "Interaction",
    items: [
      { id: "micro", label: "Micro-interactions", where: "Buttons, chips, links and the chosen marker respond" },
      { id: "modal", label: "Modal / popup", where: "\"How it works\", the profile card and the contact window" },
      { id: "accordion", label: "Accordion", where: "More on GitHub, and the groups in these settings" },
      { id: "toast", label: "Toast / notification", where: "Copying your email, saving or resetting a design" },
    ],
  },
  {
    id: "advanced",
    label: "Advanced",
    items: [
      { id: "timeline", label: "Timeline", where: "The opening, the hero, the menu and the counters" },
      { id: "morph", label: "Morphing", where: "A project card opens from its place, and the 3D shape changes with each section" },
      { id: "three-d", label: "3D", where: "The layer stack, the skills globe, the shelf and the turning ring of projects" },
      { id: "particle", label: "Particles", where: "The project lights, the dots that become your photo, and sparks where you tap" },
      { id: "webgl", label: "WebGL / Three.js", where: "The live 3D scene behind the page" },
      { id: "lottie", label: "Lottie", where: "The message drawing in Contact" },
    ],
  },
  {
    id: "background",
    label: "Background and effects",
    items: [
      { id: "gradient-bg", label: "Animated gradient", where: "Slow colour behind the page" },
      { id: "glow", label: "Glow / neon", where: "The light behind your name, the active layer and its button" },
      { id: "grain", label: "Noise / grain", where: "A fine film texture" },
      { id: "wipe", label: "Mask / wipe", where: "Course results, and the doorway above Contact" },
    ],
  },
  {
    id: "page",
    label: "Page transitions",
    items: [
      { id: "page", label: "Page transition", where: "Moving between pages" },
      { id: "shared", label: "Shared element", where: "A certificate or project title carries over to its page" },
    ],
  },
];
