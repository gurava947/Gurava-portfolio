import { jsPDF } from "jspdf";
import { describe, expect, it, vi } from "vitest";
import catalog from "../../public/data/catalog.json";
import { RESUME_CONTENT } from "../data/resume";
import { downloadResumePdf, drawResume } from "./resumePdf";
import { buildResume } from "./resumeDocument";

const profile = catalog.site.profile.defaultValues;
const { certificates } = catalog;
// Not compressed, so the words can be read back out of the file.
const draw = (choice) => drawResume(new jsPDF({ unit: "pt", format: "a4", compress: false }), buildResume({ profile, certificates, ...choice }));

describe("the resume PDF", () => {
  it("fits the short version on one page and the full one on two", () => {
    expect(draw({ length: "one" }).getNumberOfPages()).toBe(1);
    expect(draw({ length: "full" }).getNumberOfPages()).toBe(2);
  });

  it("stays on one page when it is put in order for a job", () => {
    expect(draw({ length: "one", asked: ["Supabase", "Tailwind CSS", "Python"] }).getNumberOfPages()).toBe(1);
  });

  it("never splits a project over two pages", () => {
    const pages = draw({ length: "full" }).internal.pages.slice(1).map((lines) => lines.join("\n"));
    RESUME_CONTENT.projects.forEach(({ title, links }) => {
      const at = pages.findIndex((words) => words.includes(`(${title})`));
      expect(at, title).toBeGreaterThan(-1);
      if (links.length) expect(pages[at].split(`(${title})`)[1], title).toContain(`(${links.at(-1).label || links.at(-1).text}`);
    });
  });

  it("holds real text and working links", () => {
    const file = draw({ length: "one" }).output();
    ["SUMMARY", "SKILLS", "EXPERIENCE", "PROJECTS", "EDUCATION", "CERTIFICATIONS", RESUME_CONTENT.experience.title].forEach((words) => expect(file).toContain(words));
    expect(file).toContain(`mailto:${profile.email}`);
    expect(file).toContain(RESUME_CONTENT.projects.flatMap(({ links }) => links)[0].url);
  });

  it("saves it under the name of its owner", async () => {
    const save = vi.fn();
    const Pdf = function Pdf(options) {
      return Object.assign(new jsPDF(options), { save });
    };
    await downloadResumePdf({ profile, certificates }, { jsPDF: Pdf });
    expect(save).toHaveBeenCalledWith("Guravaiah-Kukka-Resume.pdf");
  });
});
