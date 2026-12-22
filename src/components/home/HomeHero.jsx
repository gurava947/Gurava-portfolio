import HeroWords from "../HeroWords";
import ExternalLink from "./ExternalLink";
import HeroStack from "./HeroStack";
import Typewriter from "./Typewriter";

// The home-hero* class names are also what the design settings page targets for its hero layouts.
// --step is each element's turn in the entrance.
export default function HomeHero({ copy, stack, links, layout, onNavigate }) {
  const [firstName, lastName] = copy.name;
  return (
    <section className="home-hero folio-hero" data-three3d-surface="hero" data-three3d-form="core">
      <div className="container">
        <div className="home-hero-grid" data-layout-pattern={layout}>
          <div className="home-hero-copy">
            <p className="folio-role folio-enter" style={{ "--step": 0 }}>{copy.role}</p>
            <h1 className="hero-title home-hero-title">
              <HeroWords text={firstName} />
              <br />
              {/* The moving gradient needs an element of its own: the word already carries the headline
                  motion chosen in Settings, and one element can run only one of the two. */}
              <span className="hero-title-accent">
                <span className="hero-word" style={{ "--word-index": 1 }}><span className="folio-gradient-text">{lastName}</span></span>
              </span>
            </h1>
            <p className="folio-statement folio-enter" style={{ "--step": 2 }}>{copy.statement}</p>
            <div className="folio-enter" style={{ "--step": 3 }}>
              <Typewriter label={copy.typedLabel} phrases={copy.typed} />
            </div>
            <div className="folio-actions folio-enter" style={{ "--step": 4 }}>
              <a className="folio-button is-primary" href="#projects">{copy.primaryAction}</a>
              <a className="folio-button" href="/resume" onClick={(event) => onNavigate(event, "/resume")}>{copy.resumeAction}</a>
            </div>
            <p className="folio-hero-links folio-enter" style={{ "--step": 5 }}>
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
