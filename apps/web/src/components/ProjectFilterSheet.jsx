import { useMemo } from "react";
import Dialog from "@portfolio/ui/Dialog";
import { Segments } from "@portfolio/ui/controls";
import ChipChoice from "./ChipChoice";
import { countValues, filterProjects } from "../utils/catalogFilters";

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
        <ChipChoice label={copy.technologyLabel} all={copy.all} options={technologies} value={filters.technology} onChange={(technology) => onChange({ technology })} />
        <ChipChoice label={copy.categoryLabel} all={copy.all} options={categories} value={filters.category} onChange={(category) => onChange({ category })} />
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
