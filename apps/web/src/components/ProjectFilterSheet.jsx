import { useMemo, useState } from "react";
import Dialog from "@portfolio/ui/Dialog";
import { Segments } from "@portfolio/ui/controls";
import { countValues, filterProjects } from "../utils/catalogFilters";

const FIRST = 12;

// One value out of many, each with the number of projects it would leave.
function Choice({ label, all, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const chosenIsFar = options.findIndex((option) => option.value === value) >= FIRST;
  const shown = open || chosenIsFar ? options : options.slice(0, FIRST);
  return (
    <fieldset className="ui-row">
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
        <button type="button" className="ui-button is-small catalog-more" onClick={() => setOpen(true)}>
          Show {options.length - shown.length} more
        </button>
      )}
    </fieldset>
  );
}

// The filters that are not needed every time. The list behind the sheet follows each choice at once.
export default function ProjectFilterSheet({ projects, filters, total, copy, onChange, onClear, onClose }) {
  const categories = useMemo(
    () => countValues(filterProjects(projects, { ...filters, category: "" }), (project) => project.category),
    [projects, filters],
  );
  const technologies = useMemo(
    () => countValues(filterProjects(projects, { ...filters, technology: "" }), (project) => project.technologies),
    [projects, filters],
  );
  return (
    <Dialog
      title={copy.filters}
      onClose={onClose}
      footer={(close) => (
        <>
          <button type="button" className="ui-button is-primary" onClick={close}>
            Show {total} {total === 1 ? copy.resultSingle : copy.resultPlural}
          </button>
          <button type="button" className="ui-button" onClick={onClear}>{copy.clear}</button>
        </>
      )}
    >
      <div className="catalog-sheet">
        <Choice label={copy.technologyLabel} all={copy.all} options={technologies} value={filters.technology} onChange={(technology) => onChange({ technology })} />
        <Choice label={copy.categoryLabel} all={copy.all} options={categories} value={filters.category} onChange={(category) => onChange({ category })} />
        <Segments
          label={copy.sortLabel}
          options={Object.entries(copy.sortOptions).map(([id, label]) => ({ id, label }))}
          value={filters.sort}
          onChange={(sort) => onChange({ sort })}
        />
      </div>
    </Dialog>
  );
}
