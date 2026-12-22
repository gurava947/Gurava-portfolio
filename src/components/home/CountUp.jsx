import { useLayoutEffect, useState } from "react";
import { useAnimation } from "../../hooks/useAnimation";

const COUNT_MS = 1500;
// How long the opening covers the page (video-look.css).
const OPENING_MS = 900;

// A number that counts up once when it appears. Screen readers get the final number straight away.
export default function CountUp({ value }) {
  const animated = useAnimation("timeline");
  const [shown, setShown] = useState(value);

  useLayoutEffect(() => {
    if (!animated) {
      setShown(value);
      return undefined;
    }
    let frame = 0;
    let start = 0;
    const wait = document.querySelector(".site-intro") ? OPENING_MS : 0;
    const step = (now) => {
      start ||= now + wait;
      const t = Math.min(1, Math.max(0, now - start) / COUNT_MS);
      setShown(Math.round(value * (1 - (1 - t) ** 4)));
      if (t < 1) frame = window.requestAnimationFrame(step);
    };
    setShown(0);
    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [animated, value]);

  return (
    <>
      <span className="count-up" aria-hidden="true" style={{ "--digits": String(value).length }}>{shown}</span>
      <span className="visually-hidden">{value}</span>
    </>
  );
}
