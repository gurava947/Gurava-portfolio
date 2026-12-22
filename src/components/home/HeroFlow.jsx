import "../../styles/hero-flow.css";
import { useEffect, useRef, useState } from "react";
import { useAnimation, useInView } from "../../hooks/useAnimation";
import { usePointerVars } from "./usePointerVars";

const STEP_MS = 2600;
// Four steps laid out as a loop: across the top, down, and back along the bottom.
const WIRES = ["M26 24 C44 24 56 24 74 24", "M74 24 C96 24 96 76 74 76", "M74 76 C56 76 44 76 26 76"];

// One of my apps drawn as the path a request takes. It walks the steps by itself until someone picks one.
export default function HeroFlow({ projects, title }) {
  const [at, setAt] = useState({ project: 0, step: 0 });
  const [touched, setTouched] = useState(false);
  const root = useRef(null);
  const animated = useAnimation("three-d");
  const inView = useInView(root);
  const pointer = usePointerVars();
  const { flow } = projects[at.project];

  useEffect(() => {
    if (!animated || !inView || touched) return undefined;
    const timer = window.setInterval(() => {
      setAt(({ project, step }) => (step + 1 < projects[project].flow.length
        ? { project, step: step + 1 }
        : { project: (project + 1) % projects.length, step: 0 }));
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [animated, inView, touched, projects]);

  const choose = (next) => {
    setTouched(true);
    setAt(next);
  };

  return (
    <div className="hero-flow" ref={root} {...pointer}>
      <div className="hero-flow-panel folio-glass">
        <div className="hero-flow-tabs" role="group" aria-label={title}>
          {projects.map((project, index) => (
            <button key={project.title} type="button" aria-pressed={index === at.project} onClick={() => choose({ project: index, step: 0 })}>
              {project.short || project.title}
            </button>
          ))}
        </div>
        <div className="hero-flow-map">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {WIRES.map((wire, index) => (
              <g key={wire} className={index < at.step ? "is-lit" : undefined}>
                <path d={wire} />
                <path d={wire} />
              </g>
            ))}
          </svg>
          <ol>
            {flow.map((step, index) => (
              <li key={step.name} data-place={index}>
                <button
                  type="button"
                  className={index <= at.step ? "is-lit" : undefined}
                  aria-current={index === at.step ? "step" : undefined}
                  onClick={() => choose({ project: at.project, step: index })}
                >
                  {step.name}
                </button>
              </li>
            ))}
          </ol>
        </div>
        {/* Every note keeps its place, so the panel never changes height. */}
        <div className="hero-flow-notes">
          {projects.flatMap((project, projectIndex) => project.flow.map((step, index) => (
            <p key={`${project.title} ${step.name}`} className={projectIndex === at.project && index === at.step ? "is-active" : undefined}>
              {step.note}
            </p>
          )))}
        </div>
        <p className="visually-hidden" aria-live="polite">{touched ? flow[at.step].note : ""}</p>
      </div>
    </div>
  );
}
