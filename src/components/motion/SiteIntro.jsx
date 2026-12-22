import { useEffect, useState } from "react";
import { useAnimation } from "../../hooks/useAnimation";

const SEEN_KEY = "portfolio-intro-seen";
const COLUMNS = 5;
// A little longer than the animation in video-look.css, in case its end is never reported.
const LONGEST_MS = 2000;

function firstVisit() {
  try {
    if (window.sessionStorage.getItem(SEEN_KEY)) return false;
    window.sessionStorage.setItem(SEEN_KEY, "1");
    return true;
  } catch {
    return false;
  }
}

// The opening: five panels, a count to 100, then the panels lift away one after another. It plays once
// per visit, on the home page only. It never takes a click or hides anything from a screen reader.
export default function SiteIntro({ name }) {
  const animated = useAnimation("timeline");
  const [playing, setPlaying] = useState(() => animated && window.location.pathname === "/" && firstVisit());

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setTimeout(() => setPlaying(false), LONGEST_MS);
    return () => window.clearTimeout(timer);
  }, [playing]);

  if (!playing || !animated) return null;
  return (
    <div className="site-intro" aria-hidden="true">
      {Array.from({ length: COLUMNS }, (_, index) => <i key={index} style={{ "--column": index }} />)}
      <p><b /> <span>{name}</span></p>
    </div>
  );
}
