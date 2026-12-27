import { describe, expect, it } from "vitest";
import { RESUME_CONTENT } from "../data/resume";
import { buildResume, resumeText } from "./resumeDocument";

const profile = { email: "resume@example.com", mobile: "+91 99999 00000", linkedin: "https://www.linkedin.com/in/example", github: "https://github.com/example" };
const certificates = [
  { route: "/certificates/static-website", courseTitle: "Build Your Own Static Website", issuer: "CCBP", issueDate: "May 1, 2026" },
  { route: "/certificates/introduction-to-databases", courseTitle: "Introduction to Databases Course Exam", issuer: "NxtWave Intensive", issueDate: "June 1, 2026" },
];
const titles = (resume) => resume.sections.map(({ title }) => title);
const projects = (resume) => resume.sections.find(({ title }) => title === "Projects").entries.map(({ title }) => title);

describe("buildResume", () => {
  it("uses the section names that resume readers look for, in the usual order", () => {
    expect(titles(buildResume({ profile, certificates }))).toEqual(["Summary", "Skills", "Experience", "Projects", "Education", "Certifications"]);
  });

  it("keeps three projects on the one-page version and all of them on the full one", () => {
    expect(projects(buildResume({ profile, certificates }))).toHaveLength(3);
    expect(projects(buildResume({ profile, certificates, length: "full" }))).toHaveLength(RESUME_CONTENT.projects.length);
  });

  it("puts what a job asks for first and adds nothing that is not in the resume", () => {
    const plain = buildResume({ profile, certificates, length: "full" });
    const tuned = buildResume({ profile, certificates, length: "full", asked: ["Supabase", "Tailwind CSS", "Angular"] });
    expect(projects(tuned)[0]).not.toBe(projects(plain)[0]);
    expect([...projects(tuned)].sort()).toEqual([...projects(plain)].sort());
    const data = tuned.sections[1].lines.find((line) => line.label === "Data");
    expect(data.text.startsWith("Supabase")).toBe(true);
    expect(resumeText(tuned)).not.toContain("Angular");
  });

  it("gives the same resume as plain text, for forms with a text field", () => {
    const text = resumeText(buildResume({ profile, certificates }));
    expect(text).toContain("resume@example.com");
    expect(text).toContain("SKILLS");
    expect(text).toContain("Introduction to Databases Course Exam");
    expect(text).toMatch(/^[\x20-\x7e\n]*$/);
  });
});
