import { Suspense, lazy, useMemo, useState } from "react";
import Icon from "@portfolio/ui/Icon";
import { prefersReducedMotion } from "@portfolio/ui/motion";
import { PORTFOLIO } from "../../data/portfolio";
import { CARD_LAYOUTS } from "../../utils/cardStyle";
import { externalProfileUrl } from "../../utils/profile";
import FeatureRail from "../FeatureRail";
import ProjectCard from "../ProjectCard";
import GlassFolderCard from "../ui/GlassFolderCard";
import HomeAbout from "./HomeAbout";
import HomeAchievements from "./HomeAchievements";
import HomeContact from "./HomeContact";
import HomeHero from "./HomeHero";
import HomeLayers, { showsLayers } from "./HomeLayers";
import HomeProjects from "./HomeProjects";
import HomeSkills from "./HomeSkills";
import HomeTimeline from "./HomeTimeline";
import LibraryMap from "./LibraryMap";
import NameGame from "./NameGame";
import SectionHandle from "./SectionHandle";

const HomeCertificates = lazy(() => import("./HomeCertificates"));

const HOME_COLLECTION_ORDER = ["python", "responsive", "static"];

export default function HomePage({
  catalog,
  site,
  profile,
  onNavigate,
  settings,
}) {
  const copy = site.home;
  const [shelf, setShelf] = useState("");
  const collections = useMemo(
    () => HOME_COLLECTION_ORDER
      .map((id) => catalog.collections.find((collection) => collection.id === id))
      .filter(Boolean),
    [catalog.collections],
  );
  const projectsByCollection = useMemo(() => {
    const sorted = [...catalog.projects].sort((left, right) => left.sortOrder - right.sortOrder);
    return HOME_COLLECTION_ORDER.reduce((groups, id) => {
      groups[id] = sorted.filter((project) => project.collection === id);
      return groups;
    }, {});
  }, [catalog.projects]);
  const featured = useMemo(() => [
    ...(projectsByCollection.python || []).slice(0, 1),
    ...(projectsByCollection.responsive || []).slice(0, 4),
    ...(projectsByCollection.static || []).slice(0, 4),
  ], [projectsByCollection]);
  const featuredLayout = CARD_LAYOUTS.includes(settings.cardUI?.cardLayout) && settings.cardUI.cardLayout !== "rail"
    ? settings.cardUI.cardLayout
    : "grid";
  const featuredGridClass = ["depth"].includes(featuredLayout)
    ? ` is-card-rail is-card-${featuredLayout}`
    : featuredLayout !== "grid"
      ? ` is-card-${featuredLayout}`
      : "";
  const certificates = catalog.certificates || [];
  const githubUrl = externalProfileUrl(profile.github);
  const profileLinks = [
    { label: site.profile.labels.github, href: githubUrl },
    { label: site.profile.labels.linkedin, href: externalProfileUrl(profile.linkedin) },
  ].filter((link) => link.href);
  const navigate = (event, destination) => onNavigate(event, destination);
  // Not every hero is followed by the layers: some already show them.
  const sections = PORTFOLIO.sections.filter(({ id }) => id !== "stack" || showsLayers(settings.experience.hero));
  const openShelf = (id) => {
    setShelf(id);
    document.querySelector(`.collection-folder-card.is-${id}`)?.scrollIntoView?.({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  };
  const allProjects = (className) => (
    <a className={className} href="/projects" onClick={(event) => navigate(event, "/projects")}>
      {copy.projects.action.replace("{count}", String(catalog.counts.projects))} <Icon name="right" />
    </a>
  );
  const heroCounts = {
    builds: catalog.counts.projects,
    live: PORTFOLIO.projects.filter((project) => project.live).length,
    certificates: certificates.length,
  };

  return (
    <main id="main">
      <SectionHandle sections={sections} />
      <HomeHero
        copy={PORTFOLIO.hero}
        decode={settings.look.heroText === "decode"}
        stack={PORTFOLIO.stack}
        projects={PORTFOLIO.projects}
        links={profileLinks}
        counts={heroCounts}
        layout={settings.layout.homeHero}
        shelves={{ copy: copy.hero, collections, counts: catalog.counts }}
        onNavigate={navigate}
      />
      <HomeLayers copy={PORTFOLIO} />
      <HomeAbout copy={PORTFOLIO.about} />
      <HomeProjects copy={PORTFOLIO} githubUrl={githubUrl} />
      <HomeSkills copy={PORTFOLIO} />
      <HomeTimeline title={PORTFOLIO.timelineTitle} items={PORTFOLIO.timeline} />
      {settings.experience.results === "cards" ? (
        <Suspense fallback={null}>
          <HomeCertificates copy={copy.certificates} cardCopy={site.certificatesPage} certificates={certificates} fx={settings.effects} onNavigate={navigate} />
        </Suspense>
      ) : (
        <HomeAchievements copy={PORTFOLIO} certificates={certificates} onNavigate={navigate} />
      )}

      <section className="home-collections-section" id="collections" data-three3d-surface="projects">
        <div className="container">
          <header className="home-section-heading">
            <div>
              <h2 className="section-title">{copy.collections.title}</h2>
              <p className="home-section-meta">
                <strong>{catalog.counts.projects}</strong>{" "}
                {copy.collections.totalLabel?.replace("{count}", catalog.counts.projects) || `${catalog.counts.projects} builds across three shelves`}
              </p>
            </div>
            <p className="section-note">{copy.collections.note}</p>
          </header>
          <LibraryMap copy={PORTFOLIO.library} collections={collections} chosen={shelf} onChoose={openShelf} />
          <div className="home-collection-grid" data-layout-pattern={settings.layout.homeCollections}>
            {collections.map((collection, index) => (
              <GlassFolderCard
                key={collection.id}
                collection={collection}
                projects={projectsByCollection[collection.id] || []}
                index={index}
                copy={copy.collections}
                onNavigate={navigate}
                motion={settings.motion}
                open={shelf === collection.id}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="home-featured-section" id="featured" data-three3d-surface="projects">
        <div className="container">
          <header className="home-section-heading">
            <div>
              <h2 className="section-title">{copy.projects.title}</h2>
            </div>
            <p className="section-note">{copy.projects.note}</p>
          </header>
          {settings.look.featured === "grid" ? (
            <div className={`lab-project-grid lab-home-grid${featuredGridClass}`}>
              {featured.map((project) => <ProjectCard key={project.id} project={project} onNavigate={navigate} cardUI={settings.cardUI} fx={settings.effects} />)}
            </div>
          ) : (
            <FeatureRail
              projects={featured}
              onNavigate={navigate}
              rail={settings.featureRail}
              cardUI={settings.cardUI}
              fx={settings.effects}
              eyebrow={copy.projects.title}
              art={settings.look.featured === "poster" ? "cover" : "contain"}
              end={allProjects()}
            />
          )}
          {settings.look.featured === "grid" && <div className="home-featured-action">{allProjects("ui-button")}</div>}
        </div>
      </section>

      {settings.experience.game === "on" && <NameGame copy={PORTFOLIO.game} names={PORTFOLIO.hero.name} projects={catalog.projects} />}
      <HomeContact copy={PORTFOLIO.contact} email={profile.email} links={profileLinks} />
    </main>
  );
}
