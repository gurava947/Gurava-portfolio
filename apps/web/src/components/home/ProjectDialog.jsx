import { useEffect, useState } from "react";
import Dialog from "@portfolio/ui/Dialog";
import { useAnimation } from "../../hooks/useAnimation";

const STEP_MS = 1900;

// The path a request takes through one project, a step at a time. It walks through by itself until the
// visitor picks a step.
export default function ProjectDialog({ project, title, onClose }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const animated = useAnimation("modal");
  const last = project.flow.length - 1;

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
    <Dialog title={title} note={`Built with ${project.tools.join(", ")}`} onClose={onClose}>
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
    </Dialog>
  );
}
