import { RESUME_CONTENT } from "../data/resume";

// Only apps a visitor can open. This site is one of them, so its row links to the source instead of
// back to the page the visitor is already on.
const HOME_APPS = RESUME_CONTENT.projects.flatMap((project) => {
  const source = project.links.find((link) => link.label === "Source code");
  const link = source || project.links.find((item) => item.label === "Live demo");
  return link ? [{ ...project, link }] : [];
}).sort((left, right) => Number(left.link.label === "Source code") - Number(right.link.label === "Source code"));

export function HomeApps({ copy }) {
  return (
    <div className="home-shelf-panel home-apps-panel">
      <h2 className="home-apps-title">{copy.kicker}</h2>
      <div className="home-shelf-list">
        {HOME_APPS.map(({ title, description, technologies, link }) => (
          <a key={link.url} className="home-shelf-row home-app-row" href={link.url} target="_blank" rel="noreferrer">
            <span className="home-shelf-name">
              <strong>{title.split(" - ")[0]}</strong>
              <small>{description}</small>
              <span className="home-app-meta">{link.label} · {technologies.join(", ")}</span>
            </span>
            <span className="home-shelf-arrow" aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
      <p className="home-apps-note">{copy.caption}</p>
    </div>
  );
}

export function HomeAbout({ copy, onNavigate }) {
  const { experience, education, skillGroups } = RESUME_CONTENT;
  return (
    <section className="home-about-section" id="about">
      <div className="container">
        <header className="home-section-heading">
          <div>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h2 className="section-title">{copy.title}</h2>
          </div>
          <p className="section-note">{copy.note}</p>
        </header>
        <div className="home-about-grid">
          <div className="home-about-history">
            <h3 className="home-about-label">{copy.experienceLabel}</h3>
            <article className="home-about-entry">
              <h4>{experience.title}</h4>
              <p className="home-about-place">{experience.company}, {experience.location}</p>
              <p className="home-about-dates">{experience.dates} · {experience.workMode}</p>
              <ul>
                {experience.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
              </ul>
            </article>
            <h3 className="home-about-label">{copy.educationLabel}</h3>
            {education.map((item) => (
              <article className="home-about-entry" key={item.qualification}>
                <h4>{item.qualification}</h4>
                <p className="home-about-place">{item.institution}</p>
                <p className="home-about-dates">{item.dates}</p>
              </article>
            ))}
          </div>
          <div className="home-about-skills">
            <h3 className="home-about-label">{copy.skillsLabel}</h3>
            {skillGroups.map((group) => (
              <div className="home-about-skill-group" key={group.label}>
                <h4>{group.label}</h4>
                <ul>
                  {group.skills.map((skill) => <li key={skill}>{skill}</li>)}
                </ul>
              </div>
            ))}
            <a className="lab-button lab-button-secondary" href="/resume" onClick={(event) => onNavigate(event, "/resume")}>
              {copy.action} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
