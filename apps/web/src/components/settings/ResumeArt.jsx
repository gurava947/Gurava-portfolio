// The resume page as a drawing: three entries of a section, then the list of all projects.
const LAYOUTS = {
  cards: [[14, 34, 72, 44], [94, 34, 72, 44], [174, 34, 72, 44]],
  tree: [[34, 34, 212, 12], [34, 52, 212, 12], [34, 70, 212, 12]],
  horizontal: [[14, 34, 96, 44], [118, 34, 96, 44], [222, 34, 38, 44]],
};

function projectBoxes(projects, density) {
  const gap = density === "compact" ? 4 : 9;
  if (projects === "cards") return [0, 1, 2, 3].map((index) => [14 + index * (52 + gap + 2), 108, 52, 40]);
  const inset = projects === "tree" ? 20 : 0;
  return [0, 1, 2].map((index) => [14 + inset, 108 + index * (10 + gap), 232 - inset, 10]);
}

export default function ResumeArt({ layout, surface, projects, density }) {
  return (
    <svg className={`settings-resume is-${surface}`} viewBox="0 0 260 172" role="img" aria-label="A drawing of the resume page with these choices">
      <rect className="settings-resume-paper" width="260" height="172" rx="8" />
      <path d="M14 20h92" />
      {layout === "tree" && <path className="is-line" d="M22 34v48" />}
      {LAYOUTS[layout].map(([x, y, width, height]) => <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} rx="4" />)}
      <path d="M14 96h64" />
      {projects === "tree" && <path className="is-line" d="M22 108v50" />}
      {projectBoxes(projects, density).map(([x, y, width, height]) => <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} rx="3" />)}
    </svg>
  );
}
