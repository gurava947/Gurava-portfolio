// A small drawing of each page layout: [x, y, width, height] of its boxes on a 48 by 32 page.
const BOXES = {
  default: [[3, 3, 26, 9], [32, 3, 13, 9], [3, 15, 13, 14], [18, 15, 13, 14], [33, 15, 12, 14]],
  "single-column": [[11, 3, 26, 7], [11, 12, 26, 7], [11, 21, 26, 8]],
  "two-column": [[3, 3, 20, 12], [25, 3, 20, 12], [3, 17, 20, 12], [25, 17, 20, 12]],
  grid: [[3, 3, 13, 12], [18, 3, 13, 12], [33, 3, 12, 12], [3, 17, 13, 12], [18, 17, 13, 12], [33, 17, 12, 12]],
  "f-pattern": [[3, 3, 42, 7], [3, 12, 28, 7], [3, 21, 14, 8]],
  "z-pattern": [[3, 3, 20, 8], [25, 12, 20, 8], [3, 21, 20, 8]],
  "split-screen": [[0, 0, 23, 32], [25, 0, 23, 32]],
  magazine: [[3, 3, 26, 26], [31, 3, 14, 12], [31, 17, 14, 12]],
  asymmetrical: [[3, 3, 16, 18], [21, 3, 24, 11], [21, 16, 24, 13], [3, 23, 16, 6]],
  "holy-grail": [[3, 3, 7, 26], [12, 3, 24, 26], [38, 3, 7, 26]],
  masonry: [[3, 3, 13, 16], [18, 3, 13, 9], [33, 3, 12, 19], [3, 21, 13, 8], [18, 14, 13, 15], [33, 24, 12, 5]],
  "hero-landing": [[0, 0, 48, 16], [3, 18, 13, 11], [18, 18, 13, 11], [33, 18, 12, 11]],
  "full-screen": [[0, 0, 48, 32], [14, 12, 20, 8]],
};

export default function PatternArt({ pattern }) {
  return (
    <svg className="settings-pattern" viewBox="0 0 48 32" aria-hidden="true">
      {BOXES[pattern].map(([x, y, width, height], index) => <rect key={index} x={x} y={y} width={width} height={height} rx="1.6" />)}
    </svg>
  );
}
