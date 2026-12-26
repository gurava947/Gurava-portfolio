// The page for an address that leads nowhere: what happened, and two ways on.
export default function MissingPage({
  site,
  title,
  description,
  backHref = "/projects",
  backLabel = site.detail.backToCatalog,
  primaryHref = "/projects",
  primaryLabel = "Browse all projects",
  secondaryHref = "/",
  secondaryLabel = "Go home",
  lights = true,
  onNavigate,
}) {
  return (
    <main className="lab-main">
      <section className="lab-hero">
        <div className="lab-workspace-wide">
          <a className="lab-back-link" href={backHref} onClick={(event) => onNavigate(event, backHref)}>
            <span aria-hidden="true">←</span> {backLabel}
          </a>
          {lights && <span className="lights-number is-large" data-lights="count" data-lights-text="404" aria-hidden="true" />}
          <p className="lab-eyebrow">404</p>
          <h1>{title}</h1>
          <p className="lab-hero-summary">{description}</p>
          <div className="lab-hero-actions">
            <a className="ui-button is-primary" href={primaryHref} onClick={(event) => onNavigate(event, primaryHref)}>{primaryLabel}</a>
            <a className="ui-button" href={secondaryHref} onClick={(event) => onNavigate(event, secondaryHref)}>{secondaryLabel}</a>
          </div>
        </div>
      </section>
    </main>
  );
}
