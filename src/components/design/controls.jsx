import { startTransition, useId, useOptimistic } from "react";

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

export function Segments({ label, options, value, onChange }) {
  const [shown, change] = useInstant(value, onChange);
  return (
    <fieldset className="design-row">
      <legend>{label}</legend>
      <div className="design-segments">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === shown}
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

export function Slider({ label, value, range, unit = "", onChange }) {
  const id = useId();
  return (
    <div className="design-slider">
      <label htmlFor={id}>{label}</label>
      <span aria-hidden="true">{value}{unit}</span>
      <input
        id={id}
        type="range"
        min={range.min}
        max={range.max}
        step={range.step}
        value={value}
        aria-valuetext={`${value}${unit}`}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

export function Switch({ label, note, checked, onChange }) {
  const [shown, change] = useInstant(checked, onChange);
  return (
    <label className="design-switch">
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
    <details className="design-group" open={open}>
      <summary>
        <Heading>{title}</Heading>
        {note && <span>{note}</span>}
      </summary>
      <div className="design-group-body">{children}</div>
    </details>
  );
}
