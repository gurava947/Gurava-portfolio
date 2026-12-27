import { RESUME_CONTENT } from "../data/resume";
import { termsIn } from "./jobMatch";

export const SITE = "https://guravaportfolio.vercel.app";
const ON_ONE_PAGE = 3;

// Plain letters only: a resume reader can stumble over long dashes and curly quotes.
export function plain(value) {
  return String(value || "")
    .replace(/[–—]/g, "-")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[•·]/g, "-")
    .replace(/\u00a0/g, " ");
}

function webLink(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    return /^https?:$/.test(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

const shortAddress = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// Equals keep their order, so without a job post nothing moves.
function mostAskedFirst(list, asked, textOf) {
  const score = (item) => termsIn(textOf(item)).filter((term) => asked.includes(term)).length;
  return [...list].sort((left, right) => score(right) - score(left));
}

function contactOf(profile) {
  const email = String(profile.email || "").trim();
  const phone = String(profile.mobile || "").trim();
  const links = [webLink(profile.linkedin), webLink(profile.github), SITE].filter(Boolean);
  return [
    { text: RESUME_CONTENT.experience.location },
    phone && { text: phone, url: `tel:${phone.replace(/[^\d+]/g, "")}` },
    email && { text: email, url: `mailto:${email}` },
    ...links.map((url) => ({ text: shortAddress(url), url })),
  ].filter(Boolean);
}

// The resume as headings, lines and entries, for the PDF and the plain text. `asked` are the skills of a job
// post: they only change the order, never what is said. `length` is "one" page or the "full" record.
export function buildResume({ profile = {}, certificates = [], length = "one", asked = [] } = {}) {
  const { experience } = RESUME_CONTENT;
  const full = length === "full";
  const projects = mostAskedFirst(RESUME_CONTENT.projects, asked, ({ technologies }) => technologies.join(", "));
  const issuers = [...new Set(certificates.map(({ issuer }) => issuer))];
  return {
    name: plain(RESUME_CONTENT.name),
    title: plain(RESUME_CONTENT.title),
    contact: contactOf(profile),
    sections: [
      { title: "Summary", text: plain(RESUME_CONTENT.summary) },
      {
        title: "Skills",
        lines: RESUME_CONTENT.skillGroups.map((group) => ({
          label: group.label,
          text: plain(mostAskedFirst(group.skills, asked, (skill) => skill).join(", ")),
        })),
      },
      {
        title: "Experience",
        entries: [{
          title: plain(`${experience.title}, ${experience.company}`),
          note: plain(`${experience.dates} | ${experience.location} (${experience.workMode})`),
          points: experience.highlights.map(plain),
        }],
      },
      {
        title: "Projects",
        entries: (full ? projects : projects.slice(0, ON_ONE_PAGE)).map((project) => ({
          title: plain(project.title),
          note: plain([project.dates, project.technologies.join(", ")].filter(Boolean).join(" | ")),
          points: (full ? project.points : project.points.slice(0, 2)).map(plain),
          links: project.links.map(({ label, url }) => ({ text: `${label}: ${shortAddress(url)}`, url })),
        })),
      },
      {
        title: "Education",
        entries: RESUME_CONTENT.education.map((item) => ({
          title: plain(`${item.qualification}, ${item.institution}`),
          note: plain(`${item.dates} | ${item.focus}`),
        })),
      },
      full
        ? {
          title: "Certifications",
          entries: certificates.map((certificate) => ({
            title: plain(certificate.courseTitle),
            note: plain([certificate.issuer, certificate.issueDate].filter(Boolean).join(" | ")),
            links: [{ text: shortAddress(SITE + certificate.route), url: SITE + certificate.route }],
          })),
        }
        : {
          title: "Certifications",
          lines: issuers.map((issuer) => ({
            label: plain(issuer),
            text: plain(certificates.filter((certificate) => certificate.issuer === issuer).map(({ courseTitle }) => courseTitle).join("; ")),
          })),
        },
    ],
  };
}

export function resumeText(resume) {
  const out = [resume.name, resume.title, ...resume.contact.map(({ text }) => text)];
  resume.sections.forEach(({ title, text, lines = [], entries = [] }) => {
    out.push("", title.toUpperCase());
    if (text) out.push(text);
    lines.forEach((line) => out.push(`${line.label}: ${line.text}`));
    entries.forEach((entry) => {
      out.push(entry.title, entry.note);
      (entry.points || []).forEach((point) => out.push(`- ${point}`));
      (entry.links || []).forEach((link) => out.push(link.text));
    });
  });
  return `${out.join("\n")}\n`;
}
