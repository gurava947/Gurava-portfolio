import HeroWords from "../HeroWords";
import ExternalLink from "./ExternalLink";
import HeroStack from "./HeroStack";

// The home-hero* class names are also what the design settings page targets for its hero layouts.
export default function HomeHero({ copy, stack, links, layout, onNavigate }) {
  const [firstName, lastName] = copy.name;
  return (
    <section className="home-hero folio-hero" data-three3d-surface="hero">
      <div className="container">
        <div className="home-hero-grid" data-layout-pattern={layout}>
          <div className="home-hero-copy">
            <p className="folio-role">{copy.role}</p>
            <h1 className="hero-title home-hero-title">
              <HeroWords text={firstName} />
              <br />
              <span className="hero-title-accent"><HeroWords text={lastName} offset={1} /></span>
            </h1>
            <p className="folio-statement">{copy.statement}</p>
            <div className="folio-actions">
              <a className="folio-button is-primary" href="#projects">{copy.primaryAction}</a>
              <a className="folio-button" href="/resume" onClick={(event) => onNavigate(event, "/resume")}>{copy.resumeAction}</a>
            </div>
            <p className="folio-hero-links">
              {links.map((link) => <ExternalLink key={link.label} href={link.href}>{link.label}</ExternalLink>)}
            </p>
          </div>
          <div className="home-hero-visual">
            <HeroStack layers={stack} />
          </div>
        </div>
      </div>
    </section>
  );
}
