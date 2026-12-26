import HeroWords from "@portfolio/ui/HeroWords";
import "../../styles/hero-shelves.css";

const twoDigits = (number) => String(number).padStart(2, "0");

// The first design of the home page: a headline beside a panel of the three project shelves.
// `copy` is home.hero in catalog/source/site.json.
export default function HeroShelves({ copy, collections, counts, layout, onNavigate }) {
  const go = (href) => ({ href, onClick: (event) => onNavigate(event, href) });
  return (
    <section className="home-hero is-shelves" data-three3d-surface="hero">
      <div className="container">
        <div className="home-hero-grid" data-layout-pattern={layout}>
          <div className="home-hero-copy">
            <p className="eyebrow hero-eyebrow"><span className="availability-dot" /> {copy.eyebrow}</p>
            <h1 className="hero-title home-hero-title">
              <HeroWords text={copy.title} />
              <br />
              <span className="hero-title-accent"><HeroWords text={copy.titleAccent} offset={copy.title.split(" ").length} /></span>
            </h1>
            <p className="hero-description home-hero-description">{copy.description}</p>
            <div className="home-hero-actions">
              <a className="btn btn-dark rounded-pill hero-cta" {...go("/projects")}>
                {copy.action} <span className="hero-cta-icon" aria-hidden="true">→</span>
              </a>
              <a className="home-hero-secondary" {...go("/certificates")}>
                {copy.secondaryAction} <span aria-hidden="true">→</span>
              </a>
            </div>
            <dl className="home-hero-stats">
              <div><dt>{copy.stats.builds}</dt><dd>{counts.projects}</dd></div>
              <div><dt>{copy.stats.collections}</dt><dd>{collections.length}</dd></div>
              <div><dt>{copy.stats.certificates}</dt><dd>{counts.certificates}</dd></div>
            </dl>
          </div>
          <div className="home-hero-visual">
            <span className="home-hero-orbit is-one" aria-hidden="true" />
            <span className="home-hero-orbit is-two" aria-hidden="true" />
            <div className="home-shelf-panel">
              <header className="home-shelf-panel-head">
                <span>{copy.kicker}</span>
                <span>{twoDigits(counts.projects)} builds</span>
              </header>
              <div className="home-shelf-list">
                {collections.map((collection, index) => (
                  <a key={collection.id} className={`home-shelf-row is-${collection.id}`} {...go(`/projects?collection=${collection.id}`)}>
                    <span className="home-shelf-index" aria-hidden="true">{twoDigits(index + 1)}</span>
                    <span className="home-shelf-name">
                      <strong>{collection.label}</strong>
                      <small>{collection.description}</small>
                    </span>
                    <span className="home-shelf-count">{twoDigits(collection.count)}</span>
                    <span className="home-shelf-arrow" aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
              <footer className="home-shelf-panel-foot">
                <span>{copy.caption}</span>
                <span>{copy.footnote}</span>
              </footer>
            </div>
            <span className="home-hero-seal" aria-hidden="true">{twoDigits(counts.projects)}<small>builds</small></span>
          </div>
        </div>
      </div>
    </section>
  );
}
