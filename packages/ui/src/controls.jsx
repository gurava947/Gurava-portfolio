import { startTransition, useId, useOptimistic } from "react";
import { useSlidingPill } from "./slidingPill";

// The control answers on the next frame. The new design follows in a transition, because restyling the
// whole page can take a slow phone half a second.
function useInstant(value, onChange) {
  const [shown, show] = useOptimistic(value);
  const change = (next) => startTransition(() => {
    show(next);
    onChange(next);
  });
  return [shown, change];
}

// One of a few choices. `options` are { id, label, note }.
export function Segments({ label, hint, options, value, onChange, hideLabel = false }) {
  const [shown, change] = useInstant(value, onChange);
  const track = useSlidingPill(shown);
  return (
    <fieldset className="ui-row">
      <legend className={hideLabel ? "visually-hidden" : undefined}>
        {label}
        {hint && <small>{hint}</small>}
      </legend>
      <div className="ui-segments" ref={track}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === shown}
            data-chosen={option.id === shown}
            title={option.note}
            onClick={() => change(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// A number. `steps` are the values people usually want, as { label, value }, one tap each. `show` writes the
// value in words where a number with a unit would say too little.
export function Slider({ label, hint, value, range, unit = "", show = (number) => `${number}${unit}`, steps, onChange }) {
  const id = useId();
  const [shown, change] = useInstant(value, onChange);
  const track = useSlidingPill(shown);
  return (
    <div className="ui-slider">
      <label htmlFor={id}>{label}{hint && <small>{hint}</small>}</label>
      <span aria-hidden="true">{show(shown)}</span>
      <input
        id={id}
        type="range"
        min={range.min}
        max={range.max}
        step={range.step}
        value={shown}
        aria-valuetext={show(shown)}
        onChange={(event) => change(Number(event.target.value))}
      />
      {steps && (
        <div className="ui-segments" role="group" aria-label={`${label}, usual values`} ref={track}>
          {steps.map((step) => (
            <button key={step.value} type="button" aria-pressed={step.value === shown} data-chosen={step.value === shown} onClick={() => change(step.value)}>
              {step.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Switch({ label, note, checked, onChange }) {
  const [shown, change] = useInstant(checked, onChange);
  return (
    <label className="ui-switch">
      <span>
        <strong>{label}</strong>
        {note && <small>{note}</small>}
      </span>
      <input type="checkbox" role="switch" checked={shown} onChange={(event) => change(event.target.checked)} />
    </label>
  );
}

export function Group({ title, note, open = false, nested = false, children }) {
  const Heading = nested ? "h3" : "h2";
  return (
    <details className="ui-group" open={open}>
      <summary>
        <Heading>{title}</Heading>
        {note && <span>{note}</span>}
      </summary>
      <div className="ui-group-body">{children}</div>
    </details>
  );
}
