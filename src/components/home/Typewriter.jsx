import { useEffect, useState } from "react";
import { useAnimation } from "../../hooks/useAnimation";

const TYPE_MS = 46;
const DELETE_MS = 24;
const HOLD_MS = 2400;

// Types each phrase in turn. The whole list is there for screen readers, and every phrase is laid out
// invisibly behind the typed one, so the line keeps its height while the text changes.
export default function Typewriter({ label, phrases }) {
  const running = useAnimation("typewriter") && phrases.length > 1;
  const [{ index, length, deleting }, setState] = useState({ index: 0, length: phrases[0].length, deleting: false });

  useEffect(() => {
    if (!running) return undefined;
    const phrase = phrases[index];
    const full = length === phrase.length;
    const timer = window.setTimeout(() => {
      if (deleting && length === 0) setState({ index: (index + 1) % phrases.length, length: 1, deleting: false });
      else if (deleting) setState({ index, length: length - 1, deleting: true });
      else if (full) setState({ index, length: length - 1, deleting: true });
      else setState({ index, length: length + 1, deleting: false });
    }, full && !deleting ? HOLD_MS : deleting ? DELETE_MS : TYPE_MS);
    return () => window.clearTimeout(timer);
  }, [running, phrases, index, length, deleting]);

  const shown = running ? phrases[index].slice(0, length) : phrases[0];
  return (
    <p className="folio-typed">
      <span className="visually-hidden">{label} {phrases.join(", ")}.</span>
      <span className="folio-typed-label" aria-hidden="true">{label}</span>
      <span className="folio-typed-line" aria-hidden="true">
        {phrases.map((phrase) => <span className="folio-typed-size" key={phrase}>{phrase}</span>)}
        <span className="folio-typed-text">{shown}<i className={running ? "is-running" : undefined} /></span>
      </span>
    </p>
  );
}
