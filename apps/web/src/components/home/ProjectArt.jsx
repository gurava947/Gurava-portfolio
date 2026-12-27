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
  form: {
    outline: "M-92-116H50l42 42V100a16 16 0 0 1-16 16H-92a16 16 0 0 1-16-16V-100a16 16 0 0 1 16-16ZM50-116v42h42M-72-72h84M-72-34H56M-72 4H56M-66 74c14-44 30-44 24-8s18 20 28-8 16 26 34 6 20-8 36-2",
    ends: [[-72, -72], [12, -72], [-72, -34], [56, -34], [-72, 4], [56, 4], [-66, 74], [56, 62]],
  },
  wallet: {
    outline: "M-150-32h232a18 18 0 0 1 18 18V90a18 18 0 0 1-18 18h-232a18 18 0 0 1-18-18V-14a18 18 0 0 1 18-18ZM-122-32v-22a18 18 0 0 1 18-18H128a18 18 0 0 1 18 18V46a18 18 0 0 1-18 18H100M-78-72v-18a18 18 0 0 1 18-18H172a18 18 0 0 1 18 18V8a18 18 0 0 1-18 18H146M-168 8H100",
    ends: [[-134, 74], [-110, 74], [-86, 74], [-46, 74], [-22, 74], [2, 74], [66, 74]],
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
