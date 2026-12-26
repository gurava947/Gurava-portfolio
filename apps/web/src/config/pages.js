import { PORTFOLIO } from "../data/portfolio";

// The title and description of every page that has one of its own. The app sets the title when a visitor
// moves between pages; the build writes both into the prerendered HTML, where search engines read them.
const SITE = "Practice.folio";

export function describePage(pathname, { profile = {}, counts = {}, certificate = null, project = null } = {}) {
  const name = profile.name || SITE;
  if (pathname === "/") return PORTFOLIO.page;
  if (pathname === "/projects") {
    return {
      title: `Projects · ${SITE}`,
      description: `${counts.projects} Python, responsive and static web builds by ${name}, each with its source code and a preview.`,
    };
  }
  if (pathname === "/certificates") {
    return {
      title: `Certificates · ${SITE}`,
      description: `${counts.certificates} course certificates earned by ${name}, with scores and the original documents.`,
    };
  }
  if (pathname === "/resume") {
    return {
      title: `Resume · ${SITE}`,
      description: `The resume of ${name}: experience, projects, skills, education and certificates.`,
    };
  }
  if (pathname === "/settings") return { title: `Settings · ${SITE}` };
  if (certificate) {
    return {
      title: `${certificate.courseTitle} · Certificate · ${SITE}`,
      description: `The ${certificate.courseTitle} certificate of ${name}.`,
    };
  }
  if (project) return { title: `${project.title} · ${SITE}`, description: project.description };
  if (/^\/certificates\/[^/]+$/.test(pathname)) return { title: `Certificate not found · ${SITE}` };
  if (/^\/projects\/[^/]+(\/(playground|preview))?$/.test(pathname)) return { title: `Project not found · ${SITE}` };
  return { title: `Page not found · ${SITE}` };
}
