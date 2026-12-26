import { useMemo, useState } from "react";
import SearchField from "@portfolio/ui/SearchField";
import { suggestProjects } from "../../utils/catalogFilters";
import PageHead from "./PageHead";

// The page for an address that leads nowhere: what happened, and two ways on. With `projects` a visitor
// can also look for the one they meant.
export default function MissingPage({
  site,
  title,
  description,
  projects,
  backHref = "/projects",
  backLabel = site.detail.backToCatalog,
  primaryHref = "/projects",
  primaryLabel = "Browse all projects",
  secondaryHref = "/",
  secondaryLabel = "Go home",
  lights = true,
  onNavigate,
}) {
  const [query, setQuery] = useState("");
  const offers = useMemo(
    () => suggestProjects(projects || [], query).map((project) => ({ id: project.id, label: project.title, note: project.collectionLabel, route: project.route })),
    [projects, query],
  );
  return (
    <main id="main" className="lab-main">
      <PageHead
        className="missing-page"
        title={title}
        lead={description}
        back={{ href: backHref, label: backLabel }}
        onNavigate={onNavigate}
        aside={lights && <span className="lights-number is-large" data-lights="count" data-lights-text="404" aria-hidden="true" />}
      >
        {projects && (
          <SearchField
            label={site.catalog.searchLabel}
            placeholder={site.catalog.searchPlaceholder}
            value={query}
            offers={offers}
            onChange={setQuery}
            onPick={(offer) => onNavigate(null, offer.route)}
          />
        )}
        <div className="lab-hero-actions">
          <a className="ui-button is-primary" href={primaryHref} onClick={(event) => onNavigate(event, primaryHref)}>{primaryLabel}</a>
          <a className="ui-button" href={secondaryHref} onClick={(event) => onNavigate(event, secondaryHref)}>{secondaryLabel}</a>
        </div>
      </PageHead>
    </main>
  );
}
