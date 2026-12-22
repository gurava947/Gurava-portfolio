import ExternalLink from "./ExternalLink";
import HomeSection from "./HomeSection";
import { usePointerVars } from "./usePointerVars";

function FeaturedProject({ project }) {
  const pointer = usePointerVars();
  return (
    <article className="folio-glass folio-project folio-spot folio-reveal" {...pointer}>
      <header>
        <h3>{project.title}</h3>
        {project.status && <p className="folio-project-status">{project.status}</p>}
      </header>
      <p className="folio-project-summary">{project.summary}</p>
      <ol className="folio-flow" aria-label={`How ${project.title} is put together`}>
        {project.flow.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <ul className="folio-points">
        {project.points.map((point) => <li key={point}>{point}</li>)}
      </ul>
      <p className="folio-project-tools">{project.tools.join(", ")}</p>
      <p className="folio-project-links">
        {project.live && <ExternalLink href={project.live} label={`${project.title} live demo (opens in a new tab)`}>Live demo</ExternalLink>}
        <ExternalLink href={project.source} label={`${project.title} source code on GitHub (opens in a new tab)`}>Source code</ExternalLink>
      </p>
    </article>
  );
}

export default function HomeProjects({ copy, githubUrl }) {
  return (
    <HomeSection id="projects" title={copy.projectsTitle} note={copy.projectsNote}>
      <div className="folio-projects">
        {copy.projects.map((project) => <FeaturedProject key={project.title} project={project} />)}
      </div>
      <div className="folio-repos folio-reveal">
        <h3>{copy.repositoriesTitle}</h3>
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
    </HomeSection>
  );
}
