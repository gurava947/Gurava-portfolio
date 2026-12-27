// The way of the cards in CardRing.jsx. They stand on a ring that turns while the page is scrolled. A place is
// the number of the card in front; 1.5 is halfway between the second and the third.

// The share of the way between two cards, at each end of it, in which nothing turns.
const REST = 0.24;
// How far a card at the side turns away, in degrees.
const TURN = 52;
const STEPS = 12;

const within = (value) => Math.min(1, Math.max(0, value));

export const stopAt = (index, count) => index / (count - 1);

// The place on the ring for a share of the scroll, 0 to 1.
export function placeAt(progress, count) {
  const at = within(progress) * (count - 1);
  // Rounded, so a stop that is a hair short of its card still counts as that card.
  const card = Math.floor(at + 1e-9);
  const way = within((at - card - REST) / (1 - REST * 2));
  return card + way * way * (3 - 2 * way);
}

// Where a card is when it stands `away` places from the front. x and z are in ring radii.
export function poseAt(away, count) {
  const angle = (away / count) * Math.PI * 2;
  const front = (1 + Math.cos(angle)) / 2;
  return { x: Math.sin(angle), z: Math.cos(angle) - 1, turn: Math.sin(angle) * TURN, light: 0.14 + 0.86 * front ** 1.6 };
}

// One card's whole way as keyframes. --ring is the radius, which the stylesheet sets for each screen.
export function ringFrames(index, count) {
  const last = (count - 1) * STEPS;
  return Array.from({ length: last + 1 }, (_, step) => {
    const { x, z, turn, light } = poseAt(index - placeAt(step / last, count), count);
    return {
      offset: step / last,
      opacity: Number(light.toFixed(3)),
      transform: `translate3d(calc(var(--ring) * ${x.toFixed(4)}), 0, calc(var(--ring) * ${z.toFixed(4)})) rotateY(${turn.toFixed(2)}deg)`,
    };
  });
}
