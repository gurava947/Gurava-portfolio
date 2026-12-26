import { lazy, Suspense, useEffect, useState } from "react";
import ExternalLink from "@portfolio/ui/ExternalLink";
import Icon from "@portfolio/ui/Icon";
import Skeleton from "@portfolio/ui/Skeleton";
import PageHead from "./site/PageHead";
import { RESUME_CONTENT } from "../data/resume";
import { listIsInAddress, readResumeFilters, writeResumeFilters } from "../utils/resumeAddress";
import "../styles/resume-page.css";

const ResumeLibrary = lazy(() => import("./ResumeLibrary"));

const SECTIONS = [
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certificates" },
  { id: "project-library", label: "All projects" },
];

function safeWebUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function safeEmail(value) {
  const email = String(value || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

function safePhone(value) {
  const phone = String(value || "").trim();
  const dialable = phone.replace(/[^\d+]/g, "");
  return /^\+?\d{7,15}$/.test(dialable) ? { display: phone, href: `tel:${dialable}` } : null;
}

// Browsers that keep the clipboard closed still copy from a selected field.
function copyFromField(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  try {
    field.select();
    if (!document.execCommand("copy")) throw new Error("The browser did not allow copying.");
  } finally {
    field.remove();
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    copyFromField(text);
  }
}

// The name of a section stands on the left and stays there while its content passes.
function Section({ id, title, className = "", children }) {
  return (
    <section className={`resume-section ${className}`.trim()} id={id} aria-labelledby={`resume-${id}-title`}>
      <h2 id={`resume-${id}-title`}>{title}</h2>
      <div className="resume-section-body">{children}</div>
    </section>
  );
}

function Contact({ profile, onCopy }) {
  const email = safeEmail(profile.email);
  const phone = safePhone(profile.mobile);
  const links = [["LinkedIn", safeWebUrl(profile.linkedin)], ["GitHub", safeWebUrl(profile.github)]].filter(([, href]) => href);
  return (
    <address className="resume-contact">
      {email && (
        <span className="resume-contact-email">
          <a className="folio-link" href={`mailto:${email}`}>{email}</a>
          <button type="button" className="ui-button is-small" onClick={() => onCopy(email)}>Copy email</button>
        </span>
      )}
      {phone && <a className="folio-link" href={phone.href}>{phone.display}</a>}
      {links.map(([label, href]) => <ExternalLink key={label} href={href}>{label}</ExternalLink>)}
    </address>
  );
}

function Certificate({ certificate, onNavigate }) {
  const route = String(certificate.route || "").startsWith("/certificates/") ? certificate.route : "";
  const credentialUrl = safeWebUrl(certificate.certificateUrl);
  const pdfUrl = certificate.certificatePdfUrl || certificate.pdfUrl;
  return (
    <article className="resume-certificate-card">
      <h3>{route ? <a href={route} onClick={(event) => onNavigate?.(event, route)}>{certificate.courseTitle}</a> : certificate.courseTitle}</h3>
      <p>{[certificate.issuer, certificate.issueDate].filter(Boolean).join(", ")}</p>
      <div className="resume-links">
        {credentialUrl && <ExternalLink href={credentialUrl}>Verify credential</ExternalLink>}
        {pdfUrl && <ExternalLink href={pdfUrl}>Certificate PDF</ExternalLink>}
      </div>
    </article>
  );
}

export default function ResumePage({
  profile = {},
  certificates = [],
  projects = [],
  collections = [],
  routeSearch = window.location.search,
  backHref = "/",
  onBack,
  onNavigate,
  projectLayout,
  onProjectLayoutChange,
  projectDensity,
  onProjectDensityChange,
  sectionLayout = "cards",
  surface = "soft",
}) {
  const [status, setStatus] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const [listOpen, setListOpen] = useState(() => listIsInAddress(routeSearch));
  const { experience } = RESUME_CONTENT;

  // A link to the list opens it, also when the page is loaded with it. The ready-made page has it closed.
  useEffect(() => {
    if (window.location.hash === "#project-library") setListOpen(true);
  }, []);

  const toggleList = () => {
    if (listOpen) writeResumeFilters(null);
    setListOpen(!listOpen);
  };

  const copyEmail = async (email) => {
    try {
      await copyText(email);
      setStatus("Email copied.");
    } catch (error) {
      console.error("Unable to copy the resume email address.", error);
      setStatus("Could not copy the email. Use the email link instead.");
    }
  };

  const createPdf = async () => {
    setIsDownloading(true);
    setStatus("Making the PDF.");
    try {
      const { downloadResumePdf } = await import("../utils/resumePdf");
      await downloadResumePdf({ profile, certificates });
      setStatus("Your resume PDF has been downloaded.");
    } catch (error) {
      console.error("Unable to generate the resume PDF.", error);
      setStatus("The PDF could not be made. Use Print and save it as a PDF there.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <main className="resume-page" id="main" data-layout={sectionLayout} data-surface={surface}>
      <PageHead
        className="resume-hero"
        title={RESUME_CONTENT.name}
        lead={RESUME_CONTENT.headline}
        back={{ href: backHref, label: "Back", onClick: onBack }}
        onNavigate={onNavigate}
      >
        <p className="resume-summary">{RESUME_CONTENT.summary}</p>
        <div className="resume-actions">
          <button type="button" className="ui-button is-primary" onClick={createPdf} disabled={isDownloading}>Download PDF</button>
          <button type="button" className="ui-button" onClick={() => window.print()}>Print</button>
          <p role="status">{status}</p>
        </div>
        <Contact profile={profile} onCopy={copyEmail} />
      </PageHead>
      <span className="lights-rule" data-lights="line" aria-hidden="true" />

      <div className="lab-workspace-wide">
        <nav className="resume-section-nav" aria-label="Resume sections">
          <ul className="ui-chips">
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <a className="ui-chip" href={`#${id}`} onClick={id === "project-library" ? () => setListOpen(true) : undefined}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <Section id="experience" title="Experience">
          <article className="resume-entry resume-experience-entry">
            <h3>{experience.title}</h3>
            <p className="resume-entry-place">{experience.company}, {experience.location}. {experience.workMode}.</p>
            <p className="resume-entry-dates">{experience.dates}</p>
            <ul>{experience.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
          </article>
        </Section>

        <Section id="skills" title="Skills">
          <div className="resume-skill-list">
            {RESUME_CONTENT.skillGroups.map((group) => (
              <div key={group.label}>
                <h3 id={`resume-skills-${group.label}`}>{group.label}</h3>
                <ul className="ui-chips" aria-label={group.label}>{group.skills.map((skill) => <li className="ui-chip" key={skill}>{skill}</li>)}</ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="projects" title="Projects">
          <div className="resume-project-grid">
            {RESUME_CONTENT.projects.map((project) => (
              <article className="resume-project-card" key={project.title}>
                <h3>{project.title}</h3>
                {project.dates && <p className="resume-entry-dates">{project.dates}</p>}
                <p>{project.description}</p>
                {project.technologies.length > 0 && <p className="resume-project-tech">{project.technologies.join(", ")}</p>}
                {project.links.length > 0 && (
                  <div className="resume-links">
                    {project.links.map(({ label, url }) => <ExternalLink key={label} href={url}>{label}</ExternalLink>)}
                  </div>
                )}
              </article>
            ))}
          </div>
        </Section>

        <Section id="education" title="Education">
          <div className="resume-entry-list">
            {RESUME_CONTENT.education.map((item) => (
              <article className="resume-entry" key={item.institution}>
                <h3>{item.qualification}</h3>
                <p className="resume-entry-place">{item.institution}</p>
                <p className="resume-entry-dates">{item.dates}</p>
                <p>{item.focus}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section id="certifications" title="Certificates">
          <div className="resume-certificate-list">
            {certificates.map((certificate) => (
              <Certificate key={certificate.slug || certificate.courseTitle} certificate={certificate} onNavigate={onNavigate} />
            ))}
          </div>
          <a className="ui-button resume-more" href="/certificates" onClick={(event) => onNavigate?.(event, "/certificates")}>
            All certificates <Icon name="right" />
          </a>
        </Section>

        <Section id="project-library" title="All projects" className="resume-library-section">
          <p>Every exercise and page I have published here, with a search. The same list is on the <a className="folio-link" href="/projects" onClick={(event) => onNavigate?.(event, "/projects")}>projects page</a>.</p>
          <button type="button" className="ui-button" aria-expanded={listOpen} aria-controls="resume-library" onClick={toggleList}>
            {listOpen ? "Close the list" : `Show all ${projects.length} projects`}
          </button>
          <div id="resume-library">
            {listOpen && (
              <Suspense fallback={<Skeleton label="Loading the projects" lines={[60, 40]} cards={6} />}>
                <ResumeLibrary
                  projects={projects}
                  collections={collections}
                  initialFilters={readResumeFilters(routeSearch)}
                  layout={projectLayout}
                  onLayoutChange={onProjectLayoutChange}
                  density={projectDensity}
                  onDensityChange={onProjectDensityChange}
                  onNavigate={onNavigate}
                />
              </Suspense>
            )}
          </div>
        </Section>
      </div>
    </main>
  );
}
