import { useEffect, useRef, useState } from "react";
import { useAnimation } from "../../hooks/useAnimation";
import { afterNextPaint } from "@portfolio/ui/motion";

const STEP_MS = 1900;
const CLOSE_MS = 260;

// The path a request takes through one project, a step at a time. It uses the browser's own <dialog>,
// which handles focus, Escape and everything behind it.
export default function ProjectDialog({ project, title, onClose }) {
  const dialog = useRef(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const animated = useAnimation("modal");
  const last = project.flow.length - 1;

  // Opening it restyles the whole page behind it, so the button shows it was pressed first.
  useEffect(() => {
    afterNextPaint(() => {
      if (dialog.current && !dialog.current.open) dialog.current.showModal?.();
    });
  }, []);

  useEffect(() => {
    if (!animated || !playing || step >= last) return undefined;
    const timer = window.setTimeout(() => setStep((value) => value + 1), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [animated, playing, step, last]);

  const choose = (index) => {
    setPlaying(false);
    setStep(index);
  };

  return (
    <dialog
      className="folio-dialog"
      ref={dialog}
      aria-labelledby="project-dialog-title"
      // Stay mounted until the closing animation has played.
      onClose={() => (animated ? window.setTimeout(onClose, CLOSE_MS) : onClose())}
      onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}
    >
      <div className="folio-dialog-body">
        <h3 id="project-dialog-title">{title}</h3>
        <ol className="folio-route" style={{ "--step": step, "--last": last }}>
          {project.flow.map((item, index) => (
            <li key={item.name} className={index === step ? "is-active" : index < step ? "is-done" : undefined}>
              <button type="button" aria-current={index === step ? "step" : undefined} onClick={() => choose(index)}>
                <strong>{item.name}</strong>
                <span>{item.note}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="folio-project-tools">{project.tools.join(", ")}</p>
        <button type="button" className="folio-button" onClick={() => dialog.current.close()}>Close</button>
      </div>
    </dialog>
  );
}
