import "../styles/card-deck.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { animates, duration } from "./motion";

const SWIPE = 48;
const FRAMES = 18;
// The same curve as EASE_OUT, close enough for frames that are worked out one by one.
const ease = (t) => 1 - (1 - t) ** 3.4;

// The card grows out of the small one that was chosen. The picture inside is stretched back by the same
// amount in every frame, so it is uncovered and never squeezed.
function open(card, inside, from) {
  const to = card.getBoundingClientRect();
  if (!from?.width || !to.width || !card.animate) return;
  const [startX, startY] = [from.width / to.width, from.height / to.height];
  const [left, top] = [from.left - to.left, from.top - to.top];
  const steps = Array.from({ length: FRAMES + 1 }, (_, i) => ease(i / FRAMES));
  const at = steps.map((done) => [startX + (1 - startX) * done, startY + (1 - startY) * done, 1 - done]);
  const time = { duration: duration(4), easing: "linear" };
  card.animate(at.map(([x, y, rest]) => ({ transform: `translate(${left * rest}px, ${top * rest}px) scale(${x}, ${y})` })), time);
  inside.animate(at.map(([x, y]) => ({ transform: `scale(${1 / x}, ${1 / y})` })), time);
}

// One card fills the stage, the others wait as small ones at its side. Choosing one opens it from where it
// stands. It moves on by itself until the visitor touches it, and never for a visitor who wants less motion.
// Every card's words are in the page from the start; the ones that wait are only hidden.
export default function CardDeck({ label, items, art, children, seconds = 8 }) {
  const root = useRef(null);
  const cards = useRef([]);
  const from = useRef(null);
  const press = useRef(null);
  const chosen = useRef(false);
  const [{ active, before }, setPlace] = useState({ active: 0, before: -1 });
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const count = items.length;

  const show = (next, box = null) => {
    if (next === active) return;
    from.current = box || root.current.querySelector(`[data-waits="${next}"]`)?.getBoundingClientRect() || null;
    setPlace({ active: next, before: active });
  };
  const choose = (next, box) => {
    setPlaying(false);
    show((next + count) % count, box);
  };

  useEffect(() => {
    setPlaying(animates("timeline"));
    if (typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.45 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !seen || count < 2) return undefined;
    const timer = window.setTimeout(() => show((active + 1) % count), seconds * 1000);
    return () => window.clearTimeout(timer);
  });

  useLayoutEffect(() => {
    if (before < 0) return;
    const card = cards.current[active];
    // The small card that was pressed is gone now, so the focus goes to the open one.
    if (chosen.current) card.querySelector("[data-deck-focus]")?.focus({ preventScroll: true });
    chosen.current = false;
    if (animates("morph")) open(card, card.firstElementChild, from.current);
  }, [active, before]);

  const onPointerDown = (event) => {
    setPlaying(false);
    press.current = event.pointerType === "mouse" ? null : event.clientX;
  };
  const onPointerUp = (event) => {
    if (press.current === null) return;
    const moved = event.clientX - press.current;
    press.current = null;
    if (Math.abs(moved) > SWIPE) choose(active + (moved < 0 ? 1 : -1));
  };

  return (
    <div className="ui-deck" ref={root} role="group" aria-roledescription="carousel" aria-label={label} style={{ "--count": count }}>
      <div className="ui-deck-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { press.current = null; }}>
        <ol className="ui-deck-cards">
          {items.map((item, index) => (
            <li
              key={item.id}
              ref={(node) => { cards.current[index] = node; }}
              data-state={index === active ? "active" : index === before ? "before" : "waiting"}
              inert={index !== active}
            >
              <div className="ui-deck-inside">
                <div className="ui-deck-art" aria-hidden="true">{art(item)}</div>
                <div className="ui-deck-words">{children(item, index === active)}</div>
              </div>
            </li>
          ))}
        </ol>
        <ul className="ui-deck-waiting" aria-label={`Other ${label.toLowerCase()}`}>
          {items.map((item, index) => {
            const place = (index - active - 1 + count) % count;
            return (
              <li key={item.id} data-place={place} data-enters={index === before || undefined} style={{ "--place": place }} hidden={index === active}>
                <button type="button" data-waits={index} onClick={(event) => {
                  chosen.current = true;
                  choose(index, event.currentTarget.getBoundingClientRect());
                }}>
                  <span className="ui-deck-art" aria-hidden="true">{art(item)}</span>
                  <strong>{item.short || item.title}</strong>
                  {item.note && <small>{item.note}</small>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="ui-deck-bar">
        <p aria-live={playing ? "off" : "polite"}>
          <span aria-hidden="true">{active + 1} / {count}</span>
          <span className="visually-hidden">{items[active].title}, {active + 1} of {count}</span>
        </p>
        <span className="ui-deck-line" aria-hidden="true"><i style={{ transform: `scaleX(${(active + 1) / count})` }} /></span>
        <button type="button" className="ui-round" aria-label="Previous" onClick={() => choose(active - 1)}><Icon name="left" /></button>
        <button type="button" className="ui-round" aria-label="Next" onClick={() => choose(active + 1)}><Icon name="right" /></button>
        <button type="button" className="ui-round ui-deck-play" aria-label={playing ? "Stop moving on by itself" : "Move on by itself"} onClick={() => setPlaying(!playing)}>
          <Icon name={playing ? "pause" : "play"} />
        </button>
      </div>
    </div>
  );
}
