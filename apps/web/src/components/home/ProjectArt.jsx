import "../../styles/project-art.css";

// A drawing for each project, made of the same glass strands as the hero. It says what kind of app it is
// and is not a picture of it. Each one is a single outline, repeated outwards like ripples.
const DRAWINGS = {
  chat: {
    outline: "M-150-96h150a22 22 0 0 1 22 22v52a22 22 0 0 1-22 22h-96l-34 30v-30h-20a22 22 0 0 1-22-22v-52a22 22 0 0 1 22-22ZM6 18h132a22 22 0 0 1 22 22v44a22 22 0 0 1-22 22h-6v28l-32-28H6a22 22 0 0 1-22-22V40A22 22 0 0 1 6 18Z",
    ends: [[-112, -48], [-75, -48], [-38, -48], [36, 62], [72, 62], [108, 62]],
  },
  certificate: {
    outline: "M-128-94h256a16 16 0 0 1 16 16V78a16 16 0 0 1-16 16h-256a16 16 0 0 1-16-16V-78a16 16 0 0 1 16-16ZM-104-52h120M-104-22h84M66 12a28 28 0 1 0 .1 0ZM50 62l-8 40 24-14 24 14-8-40",
    ends: [[-104, 34], [-86, 34], [-68, 34], [-104, 52], [-68, 52], [-104, 70], [-86, 70], [-68, 70]],
  },
  code: {
    outline: "M-78-84-164 0l86 84M78-84 164 0 78 84M30-108-30 108",
    ends: [[-164, 0], [-78, -84], [-78, 84], [164, 0], [78, -84], [78, 84], [30, -108], [-30, 108]],
  },
  library: {
    outline: "M0-108 142-42 0 24-142-42ZM-142-6 0 60l142-66M-142 30 0 96l142-66M-142 66 0 132l142-66",
    ends: [[0, -108], [142, -42], [-142, -42], [142, -6], [-142, -6], [142, 30], [-142, 30], [142, 66], [-142, 66]],
  },
};
const RIPPLES = Array.from({ length: 11 }, (_, index) => ({ grow: 1 + index * 0.17 + index * index * 0.018, fade: 0.55 * 0.76 ** index }));

export default function ProjectArt({ name }) {
  const { outline, ends } = DRAWINGS[name] || DRAWINGS.library;
  return (
    <svg className="project-art" data-art={name} viewBox="-330 -230 660 460" preserveAspectRatio="xMidYMid slice" focusable="false">
      <g className="project-art-drawing">
        {RIPPLES.map(({ grow, fade }) => (
          <path key={grow} d={outline} transform={`rotate(${((grow - 1) * 5).toFixed(2)}) scale(${grow.toFixed(3)})`} opacity={fade.toFixed(3)} vectorEffect="non-scaling-stroke" />
        ))}
        <path className="project-art-front" d={outline} vectorEffect="non-scaling-stroke" />
        {ends.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="5" />)}
      </g>
    </svg>
  );
}
