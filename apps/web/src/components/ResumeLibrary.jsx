import { useDeferredValue, useEffect, useMemo, useState } from "react";
import SearchField from "@portfolio/ui/SearchField";
import { Segments } from "@portfolio/ui/controls";
import ChipChoice from "./ChipChoice";
import Pages from "./Pages";
import { countValues, filterProjects, paginateProjects, PROJECTS_PER_PAGE, sortProjects, suggestProjects } from "../utils/catalogFilters";
import { NO_FILTERS, writeResumeFilters } from "../utils/resumeAddress";
import "../styles/resume-library.css";

const LAYOUTS = [{ id: "cards", label: "Cards" }, { id: "tree", label: "Tree" }, { id: "list", label: "List" }];
const SPACING = [{ id: "comfortable", label: "Comfortable" }, { id: "compact", label: "Compact" }];

function shelvesOf(projects) {
  const found = new Map(projects.map((project) => [project.collection, { id: project.collection, label: project.collectionLabel }]));
  return [...found.values()];
}

function byTopic(projects) {
  const topics = new Map();
  projects.forEach((project) => {
    const topic = project.category || project.categoryLabel;
    topics.set(topic, [...(topics.get(topic) || []), project]);
  });
  return topics;
}

function Entry({ project, onNavigate }) {
  return (
    <article className="resume-archive-card">
      <h3><a href={project.route} onClick={(event) => onNavigate?.(event, project.route)}>{project.title}</a></h3>
      <p>{project.description}</p>
      <small>{[project.collectionLabel, ...(project.technologies || []).slice(0, 3)].join(", ")}</small>
    </article>
  );
}

function Tree({ shelves, projects, onNavigate }) {
  return (
    <div className="resume-project-tree">
      {shelves.map((shelf) => {
        const topics = byTopic(projects.filter((project) => project.collection === shelf.id));
        if (topics.size === 0) return null;
        return (
          <section key={shelf.id} aria-label={shelf.label}>
            <h3>{shelf.label}</h3>
            <div className="resume-tree-topics">
              {[...topics].map(([topic, entries]) => (
                <div key={topic}>
                  <h4>{topic}</h4>
                  <ul>
                    {entries.map((project) => (
                      <li key={project.id}><a href={project.route} onClick={(event) => onNavigate?.(event, project.route)}>{project.title}</a></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

// Every project, inside the resume. It is loaded when somebody opens it.
export default function ResumeLibrary({
  projects,
  collections = [],
  initialFilters = NO_FILTERS,
  layout: savedLayout,
  onLayoutChange,
  density: savedDensity,
  onDensityChange,
  onNavigate,
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [ownLayout, setOwnLayout] = useState("cards");
  const [ownDensity, setOwnDensity] = useState("comfortable");
  const layout = savedLayout || ownLayout;
  const density = savedDensity || ownDensity;
  const query = useDeferredValue(filters.query);
  const { collection, technology } = filters;

  const shelves = useMemo(() => (collections.length ? collections : shelvesOf(projects)), [collections, projects]);
  const technologies = useMemo(
    () => countValues(filterProjects(projects, { query, collection }), (project) => project.technologies || []),
    [projects, query, collection],
  );
  const found = useMemo(() => sortProjects(filterProjects(projects, { query, collection, technology })), [projects, query, collection, technology]);
  const shown = useMemo(() => paginateProjects(found, filters.page, PROJECTS_PER_PAGE), [found, filters.page]);

  useEffect(() => {
    writeResumeFilters({ query: filters.query, collection, technology, page: shown.page });
  }, [filters.query, collection, technology, shown.page]);

  const change = (part) => setFilters((current) => ({ ...current, page: 1, ...part }));
  const filtered = Boolean(filters.query || collection || technology);

  return (
    <div className="resume-library" data-density={density}>
      <SearchField
        label="Search projects"
        placeholder="Name, topic or technology"
        value={filters.query}
        onChange={(value) => change({ query: value })}
        offers={suggestProjects(projects, filters.query).map((project) => ({ id: project.id, label: project.title, note: project.collectionLabel }))}
        onPick={(offer) => change({ query: offer.label })}
      />
      <Segments
        label="Shelf"
        options={[{ id: "", label: "All" }, ...shelves.map(({ id, label }) => ({ id, label }))]}
        value={collection}
        onChange={(value) => change({ collection: value })}
      />
      <ChipChoice label="Built with" all="Anything" options={technologies} value={technology} onChange={(value) => change({ technology: value })} />
      <div className="resume-library-look">
        <Segments label="Layout" options={LAYOUTS} value={layout} onChange={(value) => { setOwnLayout(value); onLayoutChange?.(value); }} />
        <Segments label="Spacing" options={SPACING} value={density} onChange={(value) => { setOwnDensity(value); onDensityChange?.(value); }} />
      </div>

      <div className="resume-library-results">
        <p aria-live="polite">
          {shown.total
            ? `${shown.start} to ${shown.end} of ${shown.total} ${shown.total === 1 ? "project" : "projects"}`
            : "No project fits. Try another word or clear the filters."}
        </p>
        {filtered && <button type="button" className="ui-button is-small" onClick={() => setFilters(NO_FILTERS)}>Clear</button>}
      </div>

      {layout === "tree"
        ? <Tree shelves={shelves} projects={shown.items} onNavigate={onNavigate} />
        : (
          <div className={`resume-archive-grid${layout === "list" ? " is-list" : ""}`}>
            {shown.items.map((project) => <Entry key={project.id} project={project} onNavigate={onNavigate} />)}
          </div>
        )}
      {shown.pages > 1 && <Pages page={shown.page} pages={shown.pages} onGo={(page) => setFilters((current) => ({ ...current, page }))} />}
    </div>
  );
}
