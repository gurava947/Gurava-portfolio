import { useState } from "react";
import "../styles/chip-choice.css";

const FIRST = 12;

// One value out of many, each with the number of projects it would leave.
export default function ChipChoice({ label, all, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const chosenIsFar = options.findIndex((option) => option.value === value) >= FIRST;
  const shown = open || chosenIsFar ? options : options.slice(0, FIRST);
  return (
    <fieldset className="chip-choice">
      <legend>{label}</legend>
      <div className="ui-chips">
        <button type="button" className="ui-chip" aria-pressed={!value} data-chosen={!value} onClick={() => onChange("")}>{all}</button>
        {shown.map((option) => (
          <button
            key={option.value}
            type="button"
            className="ui-chip"
            aria-pressed={option.value === value}
            data-chosen={option.value === value}
            onClick={() => onChange(option.value === value ? "" : option.value)}
          >
            {option.value}
            <small>{option.count}</small>
          </button>
        ))}
      </div>
      {shown.length < options.length && (
        <button type="button" className="ui-button is-small" onClick={() => setOpen(true)}>
          Show {options.length - shown.length} more
        </button>
      )}
    </fieldset>
  );
}
