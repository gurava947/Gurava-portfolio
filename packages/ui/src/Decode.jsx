import { useEffect, useRef } from "react";
import { animates, duration, firstLook } from "./motion";

const SIGNS = "abcdefghikmnoprstuvxz0123456789{}[]<>/=+*";

// Text that settles into place letter by letter. The real words are in the page the whole time; only what
// is drawn over them changes, so search engines and screen readers never see the scramble. Over them lie the
// same letters again, unseen, and each one carries its sign (data-sign, drawn by controls.css): a sign that
// is wider than its letter cannot move the next one or break the line.
export default function Decode({ text, id = "split" }) {
  const node = useRef(null);

  useEffect(() => {
    const target = node.current;
    // Words that somebody is already reading stay as they are.
    if (!target || !animates(id) || !firstLook()) return undefined;
    const length = duration(4);
    const letters = [...text].map((letter) => {
      const place = document.createElement("span");
      place.textContent = letter;
      return place;
    });
    let frame = 0;
    let start = 0;
    let drawn = 0;
    const step = (now) => {
      if (!start) {
        start = now;
        target.replaceChildren(...letters);
      }
      const share = (now - start) / length;
      if (share >= 1) {
        target.textContent = "";
        return;
      }
      // Thirty changes a second is as fast as a letter can be seen.
      if (now - drawn > 33) {
        drawn = now;
        const settled = Math.floor(share * letters.length);
        letters.forEach((place, index) => {
          if (index < settled || place.textContent === " ") delete place.dataset.sign;
          else place.dataset.sign = SIGNS[Math.floor(Math.random() * SIGNS.length)];
        });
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
