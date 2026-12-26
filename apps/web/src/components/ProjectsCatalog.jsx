import "../styles/projects-page.css";
import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@portfolio/ui/Icon";
import SearchField from "@portfolio/ui/SearchField";
import { Segments } from "@portfolio/ui/controls";
import { prefersReducedMotion } from "@portfolio/ui/motion";
import { useSlidingPill } from "@portfolio/ui/slidingPill";
import CollectionShelf from "./CollectionShelf";
import ProjectCard from "./ProjectCard";
import ProjectSlider from "./ProjectSlider";
import PageHead from "./site/PageHead";
import { DEFAULT_SHELF_MOTION } from "../config/cardMotion";
import { getOrderedCollections } from "../config/collections";
import { DEFAULT_SHELF_3D } from "../config/shelf3d";
import { setPicked } from "../lights/picked";
import { CARD_LAYOUTS } from "../utils/cardStyle";
import { filterProjects, pageNumbers, paginateProjects, PROJECTS_PER_PAGE, PROJECTS_PER_RAIL_PAGE, sortProjects, suggestProjects } from "../utils/catalogFilters";

const ProjectFilterSheet = lazy(() => import("./ProjectFilterSheet"));

function parseFilters(search) {
  const params = new URLSearchParams(search);
  return {
    query: params.get("q") || "",
    collection: params.get("collection") || "",
    category: params.get("category") || "",
    technology: params.get("tech") || "",
    sort: ["curated", "titleAsc", "titleDesc"].includes(params.get("sort")) ? params.get("sort") : "curated",
    page: Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1),
  };
}

function filtersToSearch(filters) {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.collection) params.set("collection", filters.collection);
  if (filters.category) params.set("category", filters.category);
  if (filters.technology) params.set("tech", filters.technology);
  if (filters.sort && filters.sort !== "curated") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  const value = params.toString();
  return value ? `?${value}` : "";
}

function writeSearch(search) {
  const url = `${window.location.pathname}${search}${window.location.hash}`;
  window.history.replaceState({ ...window.history.state, appRoute: true, appScrollY: window.scrollY }, "", url);
}

const NONE = { query: "", collection: "", category: "", technology: "", sort: "curated" };

export default function ProjectsCatalog({ catalog, routeSearch = "", onNavigate, copy, cardUI = {}, cardEffects = {}, shelfMotion = DEFAULT_SHELF_MOTION, shelf3d = DEFAULT_SHELF_3D, featureRail = {} }) {
  const [filters, setFilters] = useState(() => parseFilters(routeSearch));
  const [sheet, setSheet] = useState(false);
  const deferredQuery = useDeferredValue(filters.query);
  const gridRef = useRef(null);
  const lastRouteSearch = useRef(routeSearch);
  const cardLayout = CARD_LAYOUTS.includes(cardUI.cardLayout) ? cardUI.cardLayout : "grid";
  const isRail = cardLayout === "rail" || cardLayout === "depth";
  const gridLayoutClass = isRail || cardLayout === "grid" ? "" : ` is-card-${cardLayout}`;

  useEffect(() => {
    if (lastRouteSearch.current === routeSearch) return;
    lastRouteSearch.current = routeSearch;
    setFilters(parseFilters(routeSearch));
  }, [routeSearch]);

  const collections = useMemo(() => getOrderedCollections(catalog.collections), [catalog.collections]);

  const filtered = useMemo(() => filterProjects(catalog.projects, {
    query: deferredQuery,
    collection: filters.collection,
    category: filters.category,
    technology: filters.technology,
  }), [catalog.projects, deferredQuery, filters.collection, filters.category, filters.technology]);

  const offers = useMemo(
    () => suggestProjects(catalog.projects, deferredQuery).map((project) => ({ id: project.id, label: project.title, note: project.collectionLabel, route: project.route })),
    [catalog.projects, deferredQuery],
  );

  // Tells the lights which projects are on the list.
  const narrowed = filtered.length < catalog.projects.length;
  useEffect(() => {
    setPicked(narrowed ? new Set(filtered.map((project) => project.id)) : null);
    return () => setPicked(null);
  }, [filtered, narrowed]);

  const sorted = useMemo(() => sortProjects(filtered, filters.sort), [filtered, filters.sort]);
  const pagination = useMemo(
    () => paginateProjects(sorted, filters.page, isRail ? PROJECTS_PER_RAIL_PAGE : PROJECTS_PER_PAGE),
    [sorted, filters.page, isRail],
  );

  const update = (patch) => {
    const next = { ...filters, page: 1, ...patch };
    setFilters(next);
    writeSearch(filtersToSearch(next));
  };
  const clear = () => update(NONE);
  const goToPage = (page) => {
    update({ page });
    window.requestAnimationFrame(() => gridRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" }));
  };

  useEffect(() => {
    if (pagination.page !== filters.page) {
      setFilters((current) => ({ ...current, page: pagination.page }));
    }
  }, [pagination.page, filters.page]);

  // What the sheet has switched on. The search and the shelf show themselves where they are chosen.
  const active = [
    filters.technology && { id: "technology", label: filters.technology, off: { technology: "" } },
    filters.category && { id: "category", label: filters.category, off: { category: "" } },
    filters.sort !== "curated" && { id: "sort", label: copy.sortOptions[filters.sort], off: { sort: "curated" } },
  ].filter(Boolean);
  const hasFilters = Boolean(filters.query || filters.collection || active.length);
  const looking = Boolean(filters.query || filters.category || filters.technology);
  const shelves = [
    { id: "", label: <>{copy.all}<small>{catalog.projects.length}</small></> },
    ...collections.map(({ id, label, count }) => ({
      id,
      label: <><i className={`shelf-dot is-${id}`} aria-hidden="true" />{label.replace(/ Web$/, "")}<small>{count}</small></>,
    })),
  ];

  return (
    <main className="lab-main lab-catalog-main">
      <PageHead
        className="lab-catalog-hero"
        gridClassName="lab-catalog-hero-grid"
        title={copy.title}
        accent={copy.titleAccent}
        lead={copy.description}
        back={{ href: "/", label: copy.backHome }}
        onNavigate={onNavigate}
      />

      <section className="lab-section lab-catalog-section" aria-labelledby="catalog-results">
        <h2 id="catalog-results" className="visually-hidden">Project list</h2>
        <div className="lab-workspace-wide">
          <div className="lab-catalog-controls">
            <SearchField
              label={copy.searchLabel}
              placeholder={copy.searchPlaceholder}
              value={filters.query}
              offers={offers}
              onChange={(query) => update({ query })}
              onPick={(offer) => onNavigate(null, offer.route)}
            />
            <div className="lab-catalog-choices">
              <Segments label={copy.collectionLabel} hideLabel options={shelves} value={filters.collection} onChange={(collection) => update({ collection })} />
              <button type="button" className="ui-button is-small" aria-haspopup="dialog" onClick={() => setSheet(true)}>
                <Icon name="filter" size={18} />
                {copy.filters}
                {active.length > 0 && <b className="lab-catalog-active">{active.length}</b>}
              </button>
            </div>
          </div>

          {!looking && (
            <CollectionShelf
              collections={collections}
              projects={catalog.projects}
              activeCollection={filters.collection}
              onSelect={(collection) => update({ collection })}
              motion={shelfMotion}
              shelf3d={shelf3d}
              rail={featureRail}
            />
          )}

          <div className="lab-catalog-summary">
            {/* The number of results, written by that many project lights. The next line says it in words. */}
            <span className="lights-number" data-lights="count" data-lights-text={String(pagination.total)} aria-hidden="true" />
            <p role="status" aria-live="polite">
              <strong>{pagination.total} {pagination.total === 1 ? copy.resultSingle : copy.resultPlural}</strong>
              {pagination.pages > 1 && <span>{pagination.start} to {pagination.end} shown</span>}
            </p>
            {active.length > 0 && (
              <ul className="ui-chips" aria-label="Filters that are on">
                {active.map((filter) => (
                  <li key={filter.id}>
                    <button type="button" className="ui-chip" aria-label={`Remove ${filter.label}`} onClick={() => update(filter.off)}>
                      {filter.label}
                      <Icon name="close" size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {hasFilters && pagination.total > 0 && (
              <button type="button" className="folio-link lab-catalog-clear" onClick={clear}>{copy.clear}</button>
            )}
          </div>

          <div ref={gridRef} className="lab-catalog-grid-anchor">
            {pagination.total === 0 ? (
              <div className="lab-catalog-empty">
                <strong>{copy.emptyTitle}</strong>
                <p>{copy.emptyDescription}</p>
                <button type="button" className="ui-button is-primary" onClick={clear}>{copy.clear}</button>
              </div>
            ) : isRail ? (
              <ProjectSlider
                projects={pagination.items}
                layout={cardLayout}
                cardUI={cardUI}
                effects={cardEffects}
                rail={featureRail}
                onNavigate={onNavigate}
                resetKey={`${filtersToSearch(filters)}|${pagination.page}`}
                className="lab-catalog-grid"
              />
            ) : (
              <div className={`lab-project-grid lab-catalog-grid${gridLayoutClass}`}>
                {pagination.items.map((project) => (
                  <ProjectCard key={project.id} project={project} onNavigate={onNavigate} cardUI={cardUI} fx={cardEffects} />
                ))}
              </div>
            )}
          </div>

          {pagination.pages > 1 && <Pages page={pagination.page} pages={pagination.pages} copy={copy} onGo={goToPage} />}
        </div>
      </section>

      {sheet && (
        <Suspense>
          <ProjectFilterSheet
            projects={catalog.projects}
            filters={filters}
            total={pagination.total}
            copy={copy}
            onChange={update}
            onClear={clear}
            onClose={() => setSheet(false)}
          />
        </Suspense>
      )}
    </main>
  );
}

function Pages({ page, pages, copy, onGo }) {
  const track = useSlidingPill(page);
  return (
    <nav className="lab-pagination" aria-label="Pages of projects">
      <button type="button" className="ui-round" aria-label={copy.previous} onClick={() => onGo(page - 1)} disabled={page === 1}>
        <Icon name="left" />
      </button>
      <div className="ui-segments" ref={track}>
        {pageNumbers(page, pages).map((number) => (
          <button key={number} type="button" aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined} data-chosen={number === page} onClick={() => onGo(number)}>
            {number}
          </button>
        ))}
      </div>
      <button type="button" className="ui-round" aria-label={copy.next} onClick={() => onGo(page + 1)} disabled={page === pages}>
        <Icon name="right" />
      </button>
    </nav>
  );
}
