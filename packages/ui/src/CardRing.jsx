import "../styles/card-ring.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { animates } from "./motion";
import { placeAt, poseAt, ringFrames, stopAt } from "./ringPath";

const SWIPE = 48;
const WHOLE = 1000;
// The dots behind the ring, near and far. They pass at different speeds, which gives the scene its depth.
const DRIFT = [9, 26];

const driftFrames = (by) => [{ transform: `translate3d(0, ${by}%, 0)` }, { transform: `translate3d(0, -${by}%, 0)` }];

// Cards on a ring around a column of light. The stage stays in place while the page scrolls past it, and the
// scroll turns the ring. Where the browser can bind a movement to the scroll itself (ViewTimeline), the page's
// scripts take no part in it, so it stays smooth on a busy phone; elsewhere it follows once a frame.
// Every card's words are in the page. Only the card in front can be used.
export default function CardRing({ label, items, art, children }) {
  const track = useRef(null);
  const cards = useRef([]);
  const layers = useRef([]);
  const press = useRef(null);
  const place = useRef({ start: 0, length: 1 });
  const [active, setActive] = useState(0);
  const [asked, setAsked] = useState(false);
  const count = items.length;

  useLayoutEffect(() => {
    const node = track.current;
    const moving = [
      ...cards.current.slice(0, count).map((card, index) => [card, ringFrames(index, count)]),
      ...layers.current.map((layer, index) => [layer, driftFrames(DRIFT[index])]),
    ].filter(([part]) => part?.animate);
    const timeline = window.ViewTimeline ? new window.ViewTimeline({ subject: node, axis: "block" }) : null;
    const runs = moving.map(([part, frames]) => {
      if (timeline) return part.animate(frames, { timeline, rangeStart: "contain 0%", rangeEnd: "contain 100%", fill: "both" });
      const run = part.animate(frames, { duration: WHOLE, fill: "both" });
      run.pause();
      return run;
    });

    let frame = 0;
    const update = () => {
      frame = 0;
      const { start, length } = place.current;
      const progress = Math.min(1, Math.max(0, (window.scrollY - start) / length));
      if (!timeline) runs.forEach((run) => { run.currentTime = progress * WHOLE; });
      setActive(Math.round(placeAt(progress, count)));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const measure = () => {
      place.current = {
        start: node.getBoundingClientRect().top + window.scrollY,
        length: Math.max(1, node.offsetHeight - window.innerHeight),
      };
      update();
    };
    measure();
    // Anything above that opens or loads moves the track, so the whole page is watched.
    const size = window.ResizeObserver && new ResizeObserver(measure);
    size?.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.cancelAnimationFrame(frame);
      size?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      runs.forEach((run) => run.cancel());
    };
  }, [count]);

  // A visitor who scrolls hears nothing new; one who presses a button hears which card came.
  useEffect(() => {
    if (!asked) return undefined;
    const quiet = () => setAsked(false);
    window.addEventListener("wheel", quiet, { passive: true, once: true });
    window.addEventListener("touchmove", quiet, { passive: true, once: true });
    return () => {
      window.removeEventListener("wheel", quiet);
      window.removeEventListener("touchmove", quiet);
    };
  }, [asked]);

  const go = (index) => {
    const { start, length } = place.current;
    setAsked(true);
    window.scrollTo({ top: start + stopAt(Math.min(count - 1, Math.max(0, index)), count) * length, behavior: animates("sticky") ? "smooth" : "auto" });
  };
  const onPointerDown = (event) => { press.current = event.pointerType === "mouse" ? null : event.clientX; };
  const onPointerUp = (event) => {
    if (press.current === null) return;
    const moved = event.clientX - press.current;
    press.current = null;
    if (Math.abs(moved) > SWIPE) go(active + (moved < 0 ? 1 : -1));
  };

  return (
    <div className="ui-ring" ref={track} role="group" aria-roledescription="carousel" aria-label={label} style={{ "--count": count }}>
      <div className="ui-ring-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { press.current = null; }}>
        {DRIFT.map((by, index) => <span key={by} className="ui-ring-dots" data-layer={index} ref={(node) => { layers.current[index] = node; }} aria-hidden="true" />)}
        <div className="ui-ring-scene">
          <span className="ui-ring-column" aria-hidden="true" />
          <ol className="ui-ring-cards">
            {items.map((item, index) => {
              // The first look, before any script has run.
              const { x, z, turn, light } = poseAt(index, count);
              return (
                <li
                  key={item.id}
                  ref={(node) => { cards.current[index] = node; }}
                  inert={index !== active}
                  data-front={index === active || undefined}
                  style={{ opacity: light.toFixed(3), transform: `translate3d(calc(var(--ring) * ${x.toFixed(4)}), 0, calc(var(--ring) * ${z.toFixed(4)})) rotateY(${turn.toFixed(2)}deg)` }}
                >
                  <div className="ui-ring-art" aria-hidden="true">{art(item)}</div>
                  <div className="ui-ring-words">{children(item, index === active)}</div>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="ui-ring-bar">
          <button type="button" className="ui-round" aria-label="Previous" disabled={active === 0} onClick={() => go(active - 1)}><Icon name="left" /></button>
          <ul className="ui-ring-names">
            {items.map((item, index) => (
              <li key={item.id}>
                <button type="button" aria-label={item.title} aria-current={index === active || undefined} onClick={() => go(index)}>
                  <i aria-hidden="true" />
                  <span aria-hidden="true">{item.short || item.title}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="ui-round" aria-label="Next" disabled={active === count - 1} onClick={() => go(active + 1)}><Icon name="right" /></button>
          <p className="visually-hidden" aria-live={asked ? "polite" : "off"}>{items[active].title}, {active + 1} of {count}</p>
        </div>
      </div>
    </div>
  );
}
