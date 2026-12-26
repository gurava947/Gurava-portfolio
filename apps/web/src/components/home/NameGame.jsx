import { useEffect, useRef, useState } from "react";
import HomeSection from "./HomeSection";

const readColors = () => {
  const style = window.getComputedStyle(document.documentElement);
  const color = (name) => style.getPropertyValue(name).trim() || "#ffffff";
  return { tones: ["--theme-primary", "--theme-secondary", "--theme-accent"].map(color), text: color("--theme-text"), ball: color("--theme-accent") };
};

const fill = (text, values) => Object.entries(values).reduce((line, [key, value]) => line.replace(`{${key}}`, value), text);

// A short game in which every brick is a real project. Until it starts, the lights behind the page write
// the name on the empty field.
export default function NameGame({ copy, names, projects }) {
  const [round, setRound] = useState(0);
  const [progress, setProgress] = useState(null);
  const canvasRef = useRef(null);
  const game = useRef(null);
  const count = projects.length;
  const state = progress?.state || "idle";
  const open = round > 0;

  useEffect(() => {
    if (!round) return undefined;
    let cancelled = false;
    import("../../lights/game").then(({ createGame }) => {
      if (cancelled || !canvasRef.current) return;
      game.current = createGame({
        canvas: canvasRef.current,
        projects,
        names,
        colors: readColors(),
        onChange: (next) => setProgress((current) => ({ ...current, ...next })),
      });
      canvasRef.current.focus({ preventScroll: true });
    });
    return () => {
      cancelled = true;
      game.current?.dispose();
      game.current = null;
    };
  }, [round, projects, names]);

  // Out of sight is out of play.
  useEffect(() => {
    if (!open || !canvasRef.current || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) game.current?.pause(true);
    });
    observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, [open, round]);

  const start = () => {
    setProgress(null);
    setRound((value) => value + 1);
  };
  const stop = () => {
    setProgress(null);
    setRound(0);
  };

  const over = state === "won" || state === "lost";
  const values = { hit: String(progress?.hits || 0), count: String(count), title: progress?.title || "" };
  const line = over ? fill(copy[state], values) : progress?.title ? fill(copy.hit, values) : copy.help;

  return (
    <HomeSection id="play" title={copy.title} note={fill(copy.note, values)} form="core" className="folio-game">
      <div className="game-field folio-glass" data-lights={open ? undefined : "name"} data-lights-plain>
        {open ? (
          <canvas ref={canvasRef} key={round} tabIndex={0} role="img" aria-label={copy.help} />
        ) : (
          <p className="lights-name game-name" aria-hidden="true">
            {names.map((name) => <span key={name} className="lights-line" data-lights-line>{name}</span>)}
          </p>
        )}
      </div>
      <div className="game-bar">
        <p>{line}</p>
        <div className="folio-actions">
          {(state === "playing" || state === "paused") && (
            <>
              <button type="button" className="ui-button" onClick={() => { game.current?.pause(state === "playing"); canvasRef.current?.focus({ preventScroll: true }); }}>
                {state === "playing" ? copy.pause : copy.resume}
              </button>
              <button type="button" className="ui-button" onClick={stop}>{copy.stop}</button>
            </>
          )}
          {(!open || over) && <button type="button" className="ui-button is-primary" onClick={start}>{over ? copy.again : copy.start}</button>}
        </div>
      </div>
      <p className="visually-hidden" role="status">{over ? line : ""}</p>
    </HomeSection>
  );
}
