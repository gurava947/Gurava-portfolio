import { lazy, Suspense, useContext, useEffect, useMemo, useRef, useState } from "react";
import CardRing from "@portfolio/ui/CardRing";
import { ExperienceContext, useAnimation } from "../../hooks/useAnimation";
import ExternalLink from "@portfolio/ui/ExternalLink";
import HomeSection from "./HomeSection";
import ProjectArt from "./ProjectArt";
import { usePointerVars } from "./usePointerVars";

// The ring is what a visitor sees first. The deck loads when Settings or the device asks for it.
const CardDeck = lazy(() => import("@portfolio/ui/CardDeck"));
const loadDialog = () => import("./ProjectDialog");
const ProjectDialog = lazy(loadDialog);

// The least height of a window in which a card and the names under it fit, in pixels.
const RING_FITS = "(min-height: 600px)";

function useRing() {
  const chosen = useContext(ExperienceContext).projects === "ring";
  const turns = useAnimation("three-d");
  const stays = useAnimation("sticky");
  const [fits, setFits] = useState(true);
  useEffect(() => {
    const query = window.matchMedia?.(RING_FITS);
    if (!query?.addEventListener) return undefined;
    const onChange = () => setFits(query.matches);
    onChange();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return chosen && turns && stays && fits;
}

function ProjectLinks({ project, howAction, onExplain }) {
  return (
    <p className="folio-project-links">
      <button type="button" className="ui-button is-primary" onPointerEnter={loadDialog} onFocus={loadDialog} onClick={onExplain} aria-label={`${howAction}: ${project.title}`}>{howAction}</button>
      {project.live && <ExternalLink href={project.live} label={`${project.title} live demo (opens in a new tab)`}>Live demo</ExternalLink>}
      {project.source && <ExternalLink href={project.source} label={`${project.title} source code on GitHub (opens in a new tab)`}>Source code</ExternalLink>}
    </p>
  );
}

const Tools = ({ tools }) => <ul className="folio-chips">{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>;

function DeckProject({ project, howAction, onExplain }) {
  return (
    <>
      <header>
        <h3 tabIndex={-1} data-deck-focus>{project.title}</h3>
        {project.status && <p className="folio-project-status">{project.status}</p>}
      </header>
      <p className="folio-project-summary">{project.summary}</p>
      <ul className="folio-points">
        {project.points.map((point) => <li key={point}>{point}</li>)}
      </ul>
      <Tools tools={project.tools} />
      <ProjectLinks project={project} howAction={howAction} onExplain={onExplain} />
    </>
  );
}

function StackedProject({ project, index, total, howAction, onExplain }) {
  const pointer = usePointerVars();
  const item = useRef(null);
  const pinned = useAnimation("sticky");

  // A pinned card taller than the screen has to pin by its bottom edge, or its last lines could never
  // be read. The stylesheet works out the offset from this height.
  useEffect(() => {
    if (!pinned || !item.current || typeof ResizeObserver === "undefined") return undefined;
    const node = item.current;
    const observer = new ResizeObserver(() => node.style.setProperty("--card-height", `${node.offsetHeight}px`));
    observer.observe(node);
    return () => observer.disconnect();
  }, [pinned]);

  return (
    <li ref={item} style={{ "--index": index, "--total": total }}>
      <article className="folio-glass folio-project folio-spot" {...pointer}>
        <div className="folio-project-main">
          <header>
            <h3>{project.title}</h3>
            {project.status && <p className="folio-project-status">{project.status}</p>}
          </header>
          <p className="folio-project-summary">{project.summary}</p>
          <ProjectLinks project={project} howAction={howAction} onExplain={onExplain} />
        </div>
        <div className="folio-project-side">
          <ul className="folio-points">
            {project.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
          <Tools tools={project.tools} />
        </div>
      </article>
    </li>
  );
}

export default function HomeProjects({ copy, githubUrl }) {
  const [explained, setExplained] = useState(null);
  const beside = (step) => copy.projects[(copy.projects.indexOf(explained) + step + copy.projects.length) % copy.projects.length];
  const { projects: layout } = useContext(ExperienceContext);
  const ring = useRing();
  const Cards = ring ? CardRing : CardDeck;
  const items = useMemo(() => copy.projects.map((project) => ({ ...project, id: project.title, note: project.tools.slice(0, 2).join(", ") })), [copy.projects]);
  return (
    <HomeSection id="projects" title={copy.projectsTitle} note={copy.projectsNote} form="loop">
      {layout === "stack" ? (
        <ol className="folio-projects" style={{ "--total": copy.projects.length }}>
          {copy.projects.map((project, index) => (
            <StackedProject
              key={project.title}
              project={project}
              index={index}
              total={copy.projects.length}
              howAction={copy.projectHowAction}
              onExplain={() => setExplained(project)}
            />
          ))}
        </ol>
      ) : (
        <Suspense fallback={null}>
          <Cards label={copy.projectsTitle} items={items} art={(project) => <ProjectArt name={project.art} />}>
            {(project) => <DeckProject project={project} howAction={copy.projectHowAction} onExplain={() => setExplained(copy.projects.find(({ title }) => title === project.title))} />}
          </Cards>
        </Suspense>
      )}
      <details className="folio-accordion folio-glass">
        <summary>
          <h3>{copy.repositoriesTitle}</h3>
          <span>{copy.repositories.length} more repositories</span>
        </summary>
        <div className="folio-repos">
          <ul>
            {copy.repositories.map((repo) => (
              <li key={repo.name}>
                <ExternalLink href={repo.url}>{repo.name}</ExternalLink>
                <span>{repo.summary}</span>
                <span className="folio-repo-language">{repo.language}</span>
              </li>
            ))}
          </ul>
          {githubUrl && <ExternalLink className="ui-button" href={`${githubUrl}?tab=repositories`}>{copy.repositoriesAction}</ExternalLink>}
        </div>
      </details>
      {explained && (
        <Suspense fallback={null}>
          <ProjectDialog
            project={explained}
            title={copy.projectHowTitle.replace("{title}", explained.title)}
            previous={beside(-1)}
            next={beside(1)}
            onShow={setExplained}
            onClose={() => setExplained(null)}
          />
        </Suspense>
      )}
    </HomeSection>
  );
}
