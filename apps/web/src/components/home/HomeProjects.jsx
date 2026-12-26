import { useEffect, useRef, useState } from "react";
import { useAnimation } from "../../hooks/useAnimation";
import ExternalLink from "@portfolio/ui/ExternalLink";
import HomeSection from "./HomeSection";
import ProjectDialog from "./ProjectDialog";
import { usePointerVars } from "./usePointerVars";

function FeaturedProject({ project, index, total, howAction, onExplain }) {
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
          <p className="folio-project-links">
            <button type="button" className="folio-button" onClick={onExplain} aria-label={`${howAction}: ${project.title}`}>{howAction}</button>
            {project.live && <ExternalLink href={project.live} label={`${project.title} live demo (opens in a new tab)`}>Live demo</ExternalLink>}
            <ExternalLink href={project.source} label={`${project.title} source code on GitHub (opens in a new tab)`}>Source code</ExternalLink>
          </p>
        </div>
        <div className="folio-project-side">
          <ul className="folio-points">
            {project.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
          <ul className="folio-chips">
            {project.tools.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        </div>
      </article>
    </li>
  );
}

export default function HomeProjects({ copy, githubUrl }) {
  const [explained, setExplained] = useState(null);
  return (
    <HomeSection id="projects" title={copy.projectsTitle} note={copy.projectsNote} form="layers">
      <ol className="folio-projects" style={{ "--total": copy.projects.length }}>
        {copy.projects.map((project, index) => (
          <FeaturedProject
            key={project.title}
            project={project}
            index={index}
            total={copy.projects.length}
            howAction={copy.projectHowAction}
            onExplain={() => setExplained(project)}
          />
        ))}
      </ol>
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
          {githubUrl && <ExternalLink className="folio-button" href={`${githubUrl}?tab=repositories`}>{copy.repositoriesAction}</ExternalLink>}
        </div>
      </details>
      {explained && (
        <ProjectDialog
          project={explained}
          title={copy.projectHowTitle.replace("{title}", explained.title)}
          onClose={() => setExplained(null)}
        />
      )}
    </HomeSection>
  );
}
