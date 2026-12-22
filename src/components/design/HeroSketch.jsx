import { useMemo } from "react";
import { spreadAlong, strokeText } from "../../lights/letters";

const WIDTH = 200;
const HEIGHT = 100;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const dot = (x, y) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`;

// Dots that write the words, one line each, centred.
function writing(words, count) {
  const texts = words.map(strokeText);
  const row = HEIGHT / words.length;
  const tall = Math.min(row * 0.66, ...texts.map(({ width }) => (WIDTH * 0.84) / width));
  const lines = texts.map(({ strokes, width }, index) => ({
    strokes,
    x: (WIDTH - width * tall) / 2,
    y: row * index + (row - tall) / 2,
    scaleX: tall,
    scaleY: tall,
  }));
  const { points } = spreadAlong(lines, count);
  return Array.from({ length: count }, (_, i) => dot(points[i * 2], points[i * 2 + 1])).join("");
}

function ball(count) {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - ((i + 0.5) / count) * 2;
    const reach = Math.sqrt(1 - y * y);
    return dot(WIDTH / 2 + Math.cos(i * GOLDEN_ANGLE) * reach * 40, HEIGHT / 2 + y * 40);
  }).join("");
}

const strand = (i) => `M-4 ${22 + i * 13}C50 ${8 + i * 6} 70 ${86 - i * 5} 120 ${52 + i * 4}S180 ${20 + i * 12} 204 ${44 + i * 9}`;

// A small drawing of the top of the home page, in the colours of the design it stands for: --a, --b and --c.
export default function HeroSketch({ hero, words, count = 130 }) {
  const dots = useMemo(() => {
    if (hero === "lights") return writing(words, count);
    return hero === "orb" ? ball(count) : "";
  }, [hero, words, count]);

  return (
    <svg className={`hero-sketch is-${hero}`} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      {dots && <path className="hero-sketch-dots" d={dots} />}
      {hero === "flow" && [0, 1, 2, 3, 4].map((i) => <path key={i} className="hero-sketch-strand" d={strand(i)} />)}
      {hero === "shelves" && [0, 1, 2].map((i) => <rect key={i} x={26 + i * 52} y="26" width="44" height="48" rx="5" />)}
      {["stack", "ring", "deck"].includes(hero) && [0, 1, 2].map((i) => (
        <path key={i} d={hero === "deck"
          ? "M78 24h44v54h-44z"
          : `M100 ${62 - i * 17}l44 -15l-44 -15l-44 15z`} transform={hero === "deck" ? `rotate(${(i - 1) * 24} 100 92)` : undefined} />
      ))}
      {hero === "ring" && <ellipse cx="100" cy="50" rx="74" ry="22" />}
    </svg>
  );
}
