import { Fragment, lazy, Suspense, useContext } from "react";
import { ExperienceContext } from "../../hooks/useAnimation";
import HeroWords from "@portfolio/ui/HeroWords";
import CountUp from "@portfolio/ui/CountUp";
import Decode from "@portfolio/ui/Decode";
import ExternalLink from "@portfolio/ui/ExternalLink";
import Typewriter from "./Typewriter";

// Only the design in use is sent to the visitor; the others load when Settings asks for them.
const HeroFlow = lazy(() => import("./HeroFlow"));
const HeroStack = lazy(() => import("./HeroStack"));
const HeroShelves = lazy(() => import("./HeroShelves"));
const PhotoPortrait = lazy(() => import("../../portrait/PhotoPortrait"));
const ParticleForm = lazy(() => import("../motion/ParticleForm"));

// One word of the name, moving the way Settings says. "Decode" draws signs over the letters; every other
// style is a rule for .hero-word in site-look.css.
// `exact` is a word without the space after it, for lines that are measured (lights/engine.js).
function NameWord({ text, index = 0, decode, exact = false }) {
  if (!decode && !exact) return <HeroWords text={text} offset={index} />;
  return <span className="hero-word" style={{ "--word-index": index }}>{decode ? <Decode text={text} /> : text}</span>;
}

function HeroTitle({ name: [firstName, lastName], decode }) {
  return (
    <h1 className="hero-title home-hero-title">
      <NameWord text={firstName} decode={decode} />
      <br />
      {/* The moving gradient needs an element of its own: the word already carries the headline
          motion chosen in Settings, and one element can run only one of the two. */}
      <span className="hero-title-accent">
        <span className="hero-word" style={{ "--word-index": 1 }}><span className="folio-gradient-text">{decode ? <Decode text={lastName} /> : lastName}</span></span>
      </span>
    </h1>
  );
}

// The buttons grow out of a dot, one after the other.
function HeroActions({ copy, onNavigate }) {
  return (
    <div className="folio-actions">
      <a className="ui-button is-primary ui-grow" style={{ "--step": 0 }} href="#projects">{copy.primaryAction}</a>
      <a className="ui-button ui-grow" style={{ "--step": 1 }} href="/resume" onClick={(event) => onNavigate(event, "/resume")}>{copy.resumeAction}</a>
    </div>
  );
}

function HeroStats({ copy, counts }) {
  return (
    <dl className="hero-stats folio-enter" style={{ "--step": 4 }}>
      {copy.stats.filter((stat) => counts[stat.id] > 0).map((stat) => (
        <div key={stat.id}>
          <dt>{stat.label}</dt>
          <dd><CountUp value={counts[stat.id]} /></dd>
        </div>
      ))}
    </dl>
  );
}

function HeroIntro({ copy, onNavigate, step }) {
  return (
    <>
      <p className="folio-statement folio-enter is-solid" style={{ "--step": step }}>{copy.statement}</p>
      <div className="folio-enter" style={{ "--step": step + 1 }}>
        <Typewriter label={copy.typedLabel} phrases={copy.typed} />
      </div>
      <HeroActions copy={copy} onNavigate={onNavigate} />
    </>
  );
}

function HeroLinks({ links, step }) {
  return (
    <p className="folio-hero-links folio-enter" style={{ "--step": step }}>
      {links.map((link) => <ExternalLink key={link.label} href={link.href}>{link.label}</ExternalLink>)}
    </p>
  );
}

function HeroFoot({ copy, links, counts, onNavigate }) {
  return (
    <div className="hero-orb-foot">
      <div>
        <HeroIntro copy={copy} onNavigate={onNavigate} step={2} />
      </div>
      <div>
        <HeroStats copy={copy} counts={counts} />
        <HeroLinks links={links} step={5} />
      </div>
    </div>
  );
}

// The name, written by one light for each project at the end of a strand of glass. It is printed first; the
// lights take its place once they have arrived (motion/ProjectLights.jsx), and without them it simply stays
// printed. The strands come in below it, in the space the stylesheet keeps free there.
function LightsHero({ copy, links, counts, decode, portrait, onNavigate }) {
  const letters = Math.max(...copy.name.map((word) => word.length));
  return (
    <section className={`home-hero folio-hero is-lights${portrait ? " has-portrait" : ""}`} data-three3d-surface="hero" data-three3d-form="halo">
      <div className="container hero-lights-layout">
        <div className="hero-lights-stage">
          <span className="hero-lights-halo" data-three3d-anchor aria-hidden="true" />
          <h1 className="hero-title home-hero-title lights-name" data-lights="name" style={{ "--letters": letters }}>
            {copy.name.map((word, index) => (
              <Fragment key={word}>
                {index > 0 && " "}
                <span className="lights-line" data-lights-line><NameWord text={word} index={index} decode={decode} exact /></span>
              </Fragment>
            ))}
          </h1>
          {portrait && <div className="hero-portrait"><Suspense fallback={null}><PhotoPortrait /></Suspense></div>}
          <div className="hero-lights-intro">
            <p className="folio-role"><Decode text={copy.role} /></p>
            <p className="folio-statement folio-enter is-solid" style={{ "--step": 1 }}>{copy.statement}</p>
            <HeroActions copy={copy} onNavigate={onNavigate} />
          </div>
        </div>
        <div className="hero-lights-foot">
          <div className="folio-enter" style={{ "--step": 4 }}>
            <Typewriter label={copy.typedLabel} phrases={copy.typed} />
            <p className="lights-hint">{copy.lightsHint.replace("{count}", counts.builds)}</p>
          </div>
          <HeroStats copy={copy} counts={counts} />
          <HeroLinks links={links} step={5} />
        </div>
      </div>
    </section>
  );
}

// The name over a ball of particles, with the rest of the introduction along the bottom edge.
function OrbHero({ copy, links, counts, decode, onNavigate }) {
  return (
    <section className="home-hero folio-hero is-orb" data-three3d-surface="hero" data-three3d-form="sphere">
      <p className="hero-ghost" aria-hidden="true">{copy.name.join(" ")}</p>
      <div className="container hero-orb-layout">
        <div className="hero-orb-stage">
          <div className="hero-orb" data-three3d-anchor>
            <Suspense fallback={null}><ParticleForm form="sphere" /></Suspense>
          </div>
          <div className="hero-orb-name">
            <p className="folio-role folio-enter" style={{ "--step": 0 }}>{copy.role}</p>
            <HeroTitle name={copy.name} decode={decode} />
          </div>
        </div>
        <HeroFoot copy={copy} links={links} counts={counts} onNavigate={onNavigate} />
      </div>
    </section>
  );
}

// The home-hero* class names are also what the design settings page targets for its hero layouts.
// --step is each element's turn in the entrance.
export default function HomeHero({ copy, stack, projects, links, counts, layout, shelves, decode, onNavigate }) {
  const { hero, portrait } = useContext(ExperienceContext);
  if (hero === "shelves") {
    return (
      <Suspense fallback={<div className="home-hero" />}>
        <HeroShelves {...shelves} layout={layout} onNavigate={onNavigate} />
      </Suspense>
    );
  }
  if (hero === "lights") return <LightsHero copy={copy} links={links} counts={counts} decode={decode} portrait={portrait !== "off"} onNavigate={onNavigate} />;
  if (hero === "orb") return <OrbHero copy={copy} links={links} counts={counts} decode={decode} onNavigate={onNavigate} />;
  return (
    <section className="home-hero folio-hero" data-three3d-surface="hero" data-three3d-form="core">
      <div className="container">
        <div className="home-hero-grid" data-layout-pattern={layout}>
          <div className="home-hero-copy">
            <p className="folio-role folio-enter" style={{ "--step": 0 }}>{copy.role}</p>
            <HeroTitle name={copy.name} decode={decode} />
            <HeroIntro copy={copy} onNavigate={onNavigate} step={2} />
            <HeroLinks links={links} step={5} />
          </div>
          <div className="home-hero-visual">
            <Suspense fallback={null}>
              {hero === "flow" ? <HeroFlow projects={projects.filter((project) => project.live)} title={copy.flowTitle} /> : <HeroStack layers={stack} />}
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
