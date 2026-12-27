import { Suspense, lazy, useState } from "react";
import { LoadSpinner } from "@portfolio/ui/LoadSpinner";
import Skeleton from "@portfolio/ui/Skeleton";
import Icon from "@portfolio/ui/Icon";
import photo from "../../assets/profile/guravaiah-kukka.webp?no-inline";
import { PORTFOLIO } from "../../data/portfolio";
import { resolveThree3dPalette } from "../../config/three3d";
import CertificateCard from "../CertificateCard";
import CollectionShelf from "../CollectionShelf";
import FeatureRail from "../FeatureRail";
import ProjectCard from "../ProjectCard";
import HeroSketch from "./HeroSketch";
import OptionSketch from "./OptionSketch";
import ResumeArt from "./ResumeArt";

const Three3DStage = lazy(() => import("../Three3DStage"));

// The top of the home page in small: the menu in its place, the photo, and a heading, text and a button in the
// type and surface that are on.
function Sample({ settings, children }) {
  const { hero, menu, portrait } = settings.experience;
  const [first, last] = PORTFOLIO.hero.name;
  return (
    <div className="settings-sample" data-menu={menu}>
      <span className="settings-sample-menu" aria-hidden="true"><i /><i /><i /><i /></span>
      <div className="settings-sample-hero">
        <HeroSketch hero={hero} words={PORTFOLIO.hero.name} count={300} />
        {hero === "lights" && portrait !== "off" && <img src={photo} alt="" width="720" height="720" />}
      </div>
      <div className="settings-sample-panel">
        <h3>{first} <span className="folio-gradient-text">{last}</span></h3>
        <p>{PORTFOLIO.about.status}</p>
        <span className="ui-button is-primary is-small">{PORTFOLIO.hero.resumeAction || "Resume"}</span>
      </div>
      {children}
    </div>
  );
}

// The home page from its top down to the projects.
function Pages({ settings }) {
  return <Sample settings={settings}><OptionSketch path="experience.projects" id={settings.experience.projects} /></Sample>;
}

function MotionSample({ settings }) {
  const [round, setRound] = useState(0);
  return (
    <>
      <div className="settings-moves" key={`${settings.experience.reveal}-${settings.experience.speed}-${round}`} inert>
        <Sample settings={settings} />
      </div>
      <button type="button" className="ui-button is-small" onClick={() => setRound(round + 1)}><Icon name="play" size={16} />Play again</button>
    </>
  );
}

function Scene({ settings, projects, palette }) {
  if (settings.three3d.style === "off") return <p className="ui-note">The 3D scene is off. Pick one below to see it here.</p>;
  const { form } = settings.experience;
  return (
    <div className="settings-scene">
      <Suspense fallback={null}>
        <Three3DStage
          className="is-preview"
          surface="hero"
          settings={settings.three3d}
          projects={projects}
          palette={resolveThree3dPalette(settings.three3d, palette)}
          reducedMotion={settings.reducedMotion}
          form={form === "auto" ? "core" : form}
          fallback={<p className="ui-note">This browser cannot draw 3D, so the pages show their plain background.</p>}
        />
      </Suspense>
    </div>
  );
}

function Cards({ settings, previewProjects, certificates }) {
  return (
    <div className="settings-cards" inert>
      {previewProjects.slice(0, 1).map((project) => <ProjectCard key={project.id} project={project} cardUI={settings.cardUI} fx={settings.effects} preview animatePreview />)}
      {certificates.slice(0, 1).map((certificate) => <CertificateCard key={certificate.id} certificate={certificate} fx={settings.effects} preview />)}
    </div>
  );
}

function Shelves({ settings, projects, previewProjects, collections }) {
  return (
    <div className="settings-shelves" inert>
      <CollectionShelf collections={collections} projects={projects} motion={settings.motion} shelf3d={settings.shelf3d} preview />
      <FeatureRail projects={previewProjects} rail={settings.featureRail} cardUI={settings.cardUI} fx={settings.effects} preview />
    </div>
  );
}

// What a section changes, in real parts of the site and with the real settings.
const PREVIEWS = {
  designs: Sample,
  colour: Sample,
  type: Sample,
  pages: Pages,
  motion: MotionSample,
  light: Scene,
  cards: Cards,
  shelves: Shelves,
  resume: ({ settings }) => <ResumeArt {...settings.resume} />,
  loading: ({ settings }) => (
    <div className="settings-loading">
      <LoadSpinner settings={settings.loader} label="Loading projects" size="lg" />
      <Skeleton cards={3} />
    </div>
  ),
};

export default function SettingsPreview({ section, ...shared }) {
  const Preview = PREVIEWS[section];
  return (
    <aside className="settings-preview" aria-label="Preview">
      <Preview {...shared} />
    </aside>
  );
}
