import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import certificates from "../../public/data/certificates.json";
import site from "../../../../packages/catalog/source/site.json";
import CertificatesIndex from "./CertificatesIndex";

const list = Array.isArray(certificates) ? certificates : certificates.certificates;

describe("CertificatesIndex", () => {
  it("shows every certificate and says how many there are", () => {
    render(<CertificatesIndex certificates={list} copy={site.certificatesPage} onNavigate={() => {}} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(`${site.certificatesPage.title} ${site.certificatesPage.titleAccent}`);
    expect(screen.getByText(new RegExp(`^${list.length} course certificates`))).toBeInTheDocument();
    list.forEach((certificate) => expect(screen.getByRole("heading", { level: 2, name: certificate.courseTitle })).toBeInTheDocument());
    expect(document.body.textContent).not.toMatch(/as supplied/i);
  });
});
