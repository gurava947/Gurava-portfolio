import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RESUME_CONTENT } from "../data/resume";
import ResumePage from "./ResumePage";
import { downloadResumePdf } from "../utils/resumePdf";

vi.mock("../utils/resumePdf", () => ({
  downloadResumePdf: vi.fn(),
}));

const profile = {
  email: "resume@example.com",
  mobile: "+1 (555) 123-4567",
  linkedin: "https://www.linkedin.com/in/example",
  github: "https://github.com/example",
};

const certificates = [
  {
    slug: "static-website",
    route: "/certificates/static-website",
    courseTitle: "Build Your Own Static Website",
    issuer: "NxtWave Intensive",
    issueDate: "April 29, 2026",
    certificateUrl: "https://certificates.example/static",
    certificatePdfUrl: "/assets/static-certificate.pdf",
  },
];

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");

afterEach(() => {
  vi.clearAllMocks();
  if (originalClipboard) Object.defineProperty(navigator, "clipboard", originalClipboard);
  else delete navigator.clipboard;
  window.history.replaceState({}, "", "/");
});

const projectCatalog = Array.from({ length: 25 }, (_, index) => ({
  id: `python-project-${index + 1}`,
  title: `Python project ${index + 1}`,
  route: `/projects/python-project-${index + 1}`,
  collection: "python",
  collectionLabel: "Python",
  category: "Python",
  categoryLabel: "Python",
  description: `Practice build ${index + 1}.`,
  technologies: index === 24 ? ["Python 3.10", "WebRTC"] : ["Python 3.10", "Pyodide"],
}));

const collections = [{ id: "python", label: "Python", count: projectCatalog.length }];

describe("ResumePage", () => {
  it("links each listed certificate to its page in this site and to its PDF", () => {
    const onNavigate = vi.fn((event) => event.preventDefault());
    render(<ResumePage profile={profile} certificates={certificates} onNavigate={onNavigate} />);

    const certificateLink = screen.getByRole("link", { name: "Build Your Own Static Website" });
    expect(certificateLink).toHaveAttribute("href", "/certificates/static-website");
    fireEvent.click(certificateLink);
    expect(onNavigate).toHaveBeenCalledWith(expect.anything(), "/certificates/static-website");
    // The provider's address shows visitors an advert, so it is not offered as proof.
    expect(document.querySelector('a[href="https://certificates.example/static"]')).toBeNull();
    expect(screen.getByRole("link", { name: /^Certificate PDF/ })).toHaveAttribute("href", "/assets/static-certificate.pdf");
  });

  it("copies the public email address and announces success", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<ResumePage profile={profile} certificates={certificates} />);

    fireEvent.click(screen.getByRole("button", { name: "Copy email" }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith("resume@example.com"));
    expect(await screen.findByText("Email copied.")).toBeInTheDocument();
  });

  it("offers a direct PDF download and hands it the same profile and certificate data", async () => {
    downloadResumePdf.mockResolvedValue(undefined);
    render(<ResumePage profile={profile} certificates={certificates} />);

    fireEvent.click(screen.getByRole("button", { name: "Download PDF" }));

    await waitFor(() => expect(downloadResumePdf).toHaveBeenCalledWith({ profile, certificates, length: "one" }));
    expect(await screen.findByText("Your resume PDF has been downloaded.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Full" }));
    fireEvent.click(screen.getByRole("button", { name: "Download PDF" }));
    await waitFor(() => expect(downloadResumePdf).toHaveBeenLastCalledWith({ profile, certificates, length: "full" }));
  });

  it("copies the whole resume as plain text for job sites with a text field", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<ResumePage profile={profile} certificates={certificates} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy as text" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(expect.stringContaining("EXPERIENCE")));
    expect(await screen.findByText("Resume copied as text.")).toBeInTheDocument();
  });

  it("shows which projects use a skill", () => {
    render(<ResumePage profile={profile} certificates={certificates} />);
    const skill = screen.getByRole("button", { name: /^WebRTC/ });
    fireEvent.click(skill);
    expect(skill).toHaveAttribute("aria-pressed", "true");
    const used = [...document.querySelectorAll(".resume-project-card[data-uses='true'] h3")].map((title) => title.textContent);
    expect(used).toEqual(["InChat - Real-Time Messaging App"]);
    fireEvent.click(skill);
    expect(document.querySelector("[data-uses]")).toBeNull();
    // Nothing to show for this one, so it is not a button.
    expect(screen.queryByRole("button", { name: /^Kubernetes/ })).toBeNull();
  });

  it("compares a job post with the resume and makes a PDF in that order", async () => {
    downloadResumePdf.mockResolvedValue(undefined);
    render(<ResumePage profile={profile} certificates={certificates} />);
    fireEvent.change(await screen.findByLabelText("Job description"), { target: { value: "React, MongoDB and Angular" } });
    expect(await screen.findByRole("list", { name: "In this resume" })).toHaveTextContent("React");
    expect(screen.getByRole("list", { name: "Learning now" })).toHaveTextContent("MongoDB");
    expect(screen.getByRole("list", { name: "Not in this resume" })).toHaveTextContent("Angular");
    fireEvent.click(screen.getByRole("button", { name: "PDF for this job" }));
    await waitFor(() => expect(downloadResumePdf).toHaveBeenCalledWith({ profile, certificates, length: "one", asked: ["React", "MongoDB", "Angular"] }));
  });

  it("opens the browser print flow from the resume action", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<ResumePage profile={profile} certificates={certificates} />);

    fireEvent.click(screen.getByRole("button", { name: "Print" }));

    expect(print).toHaveBeenCalledOnce();
    print.mockRestore();
  });

  it("links each project to the pages it has, and to nothing else", () => {
    render(<ResumePage profile={profile} certificates={certificates} />);

    RESUME_CONTENT.projects.forEach((project) => {
      const card = screen.getByRole("heading", { name: project.title }).closest("article");
      expect([...card.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual(project.links.map(({ url }) => url));
    });
  });

  it("shows the skills in the groups of the home page", () => {
    render(<ResumePage profile={profile} certificates={certificates} />);
    expect(screen.getByRole("list", { name: "Backend" })).toHaveTextContent("Node.js");
    expect(screen.getByRole("list", { name: "Data" })).toHaveTextContent("PostgreSQL");
  });

  it("keeps the project list closed until it is opened, and remembers that in the address", async () => {
    render(<ResumePage profile={profile} certificates={certificates} projects={projectCatalog} collections={collections} />);

    expect(screen.queryByRole("link", { name: "Python project 1" })).not.toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: "Show all 25 projects" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggle);
    expect(await screen.findByRole("link", { name: "Python project 1" })).toHaveAttribute("href", "/projects/python-project-1");
    await waitFor(() => expect(window.location.search).toBe("?resume_page=1"));

    fireEvent.click(screen.getByRole("button", { name: "Close the list" }));
    expect(screen.queryByRole("link", { name: "Python project 1" })).not.toBeInTheDocument();
    expect(window.location.search).toBe("");
  });

  it("opens the project list from the section links", async () => {
    render(<ResumePage profile={profile} certificates={certificates} projects={projectCatalog} collections={collections} />);
    fireEvent.click(screen.getByRole("link", { name: "All projects" }));
    expect(await screen.findByRole("link", { name: "Python project 1" })).toBeInTheDocument();
  });

  const openLibrary = async (props = {}) => {
    render(
      <ResumePage profile={profile} certificates={certificates} projects={projectCatalog} collections={collections} routeSearch="?resume_page=1" {...props} />,
    );
    return screen.findByRole("combobox", { name: "Search projects" });
  };

  it("goes through the pages of the project list", async () => {
    const onNavigate = vi.fn((event) => event.preventDefault());
    await openLibrary({ onNavigate });

    expect(screen.getByText("1 to 24 of 25 projects")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Python project 25" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    const lastProject = await screen.findByRole("link", { name: "Python project 25" });
    expect(screen.getByText("25 to 25 of 25 projects")).toBeInTheDocument();
    fireEvent.click(lastProject);
    expect(onNavigate).toHaveBeenCalledWith(expect.anything(), "/projects/python-project-25");
  });

  it("searches the project list and shows it as a tree", async () => {
    const search = await openLibrary();

    fireEvent.change(search, { target: { value: "WebRTC" } });
    expect(await screen.findByText("1 to 1 of 1 project")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Python project 25" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tree" }));
    expect(screen.getByRole("region", { name: "Python" })).toContainElement(screen.getByRole("link", { name: "Python project 25" }));
  });

  it("filters by what a project is built with and clears everything again", async () => {
    await openLibrary();

    fireEvent.click(within(document.getElementById("resume-library")).getByRole("button", { name: /^WebRTC/ }));
    expect(await screen.findByText("1 to 1 of 1 project")).toBeInTheDocument();
    expect(window.location.search).toBe("?resume_technology=WebRTC&resume_page=1");

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(await screen.findByText("1 to 24 of 25 projects")).toBeInTheDocument();
  });

  it("says so when nothing fits", async () => {
    const search = await openLibrary();
    fireEvent.change(search, { target: { value: "zzz" } });
    expect(await screen.findByText("No project fits. Try another word or clear the filters.")).toBeInTheDocument();
  });

  it("restores the search and the page from the address and offers the way back", async () => {
    const onBack = vi.fn((event) => event.preventDefault());
    const search = await openLibrary({ routeSearch: "?resume_q=Python&resume_page=2", backHref: "/projects", onBack });

    expect(search).toHaveValue("Python");
    expect(screen.getByText("25 to 25 of 25 projects")).toBeInTheDocument();
    expect(window.location.search).toBe("?resume_q=Python&resume_page=2");
    const back = screen.getByRole("link", { name: "Back" });
    expect(back).toHaveAttribute("href", "/projects");
    fireEvent.click(back);
    expect(onBack).toHaveBeenCalled();
  });

  it("keeps the layout and the spacing of the list in step with the settings", async () => {
    const onProjectLayoutChange = vi.fn();
    const onProjectDensityChange = vi.fn();
    await openLibrary({ projectLayout: "tree", projectDensity: "compact", onProjectLayoutChange, onProjectDensityChange });

    expect(screen.getByRole("button", { name: "Tree" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Compact" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "List" }));
    fireEvent.click(screen.getByRole("button", { name: "Comfortable" }));
    expect(onProjectLayoutChange).toHaveBeenCalledWith("list");
    expect(onProjectDensityChange).toHaveBeenCalledWith("comfortable");
  });

  it("applies the selected resume layout and keeps section and contact links usable", () => {
    render(
      <ResumePage
        profile={profile}
        certificates={certificates}
        projects={projectCatalog}
        collections={collections}
        sectionLayout="horizontal"
        surface="glass"
      />,
    );

    const resume = document.querySelector(".resume-page");
    expect(resume).toHaveAttribute("data-layout", "horizontal");
    expect(resume).toHaveAttribute("data-surface", "glass");
    expect(screen.getByRole("link", { name: "resume@example.com" })).toHaveAttribute("href", "mailto:resume@example.com");
    expect(screen.getByRole("link", { name: "+1 (555) 123-4567" })).toHaveAttribute("href", "tel:+15551234567");
    expect(screen.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", "https://www.linkedin.com/in/example");

    for (const link of screen.getByRole("navigation", { name: "Resume sections" }).querySelectorAll("a")) {
      expect(document.querySelector(link.getAttribute("href"))).not.toBeNull();
    }
  });

  it("shows the photo beside the name", async () => {
    render(<ResumePage profile={profile} certificates={certificates} projects={projectCatalog} onNavigate={() => {}} onBack={() => {}} backHref="/" />);
    expect(await screen.findByRole("img", { name: `Photo of ${RESUME_CONTENT.name}` })).toBeInTheDocument();
  });
});
