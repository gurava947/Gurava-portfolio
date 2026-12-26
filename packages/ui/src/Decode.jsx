import { useEffect, useRef } from "react";
import { animates, duration } from "./motion";

const SIGNS = "abcdefghikmnoprstuvxz0123456789{}[]<>/=+*";

// Text that settles into place letter by letter. The real words are in the page the whole time; only what
// is drawn over them changes, so search engines and screen readers never see the scramble.
export default function Decode({ text, id = "split" }) {
  const node = useRef(null);

  useEffect(() => {
    const target = node.current;
    if (!target || !animates(id)) return undefined;
    const length = duration(4);
    let frame = 0;
    let start = 0;
    let drawn = 0;
    const step = (now) => {
      start ||= now;
      const share = (now - start) / length;
      if (share >= 1) {
        target.textContent = "";
        return;
      }
      // Thirty changes a second is as fast as a letter can be seen.
      if (now - drawn > 33) {
        drawn = now;
        const settled = Math.floor(share * text.length);
        target.textContent = text.slice(0, settled) + [...text.slice(settled)]
          .map((letter) => (letter === " " ? letter : SIGNS[Math.floor(Math.random() * SIGNS.length)]))
          .join("");
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      target.textContent = "";
    };
  }, [text, id]);

  return (
    <span className="ui-decode">
      <span className="ui-decode-text">{text}</span>
      <span className="ui-decode-play" aria-hidden="true" ref={node} />
    </span>
  );
}
