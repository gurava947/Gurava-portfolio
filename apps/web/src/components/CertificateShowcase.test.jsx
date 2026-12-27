import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import catalog from "../../public/data/catalog.json";
import CertificateShowcase from "./CertificateShowcase";

const show = (data) => render(<CertificateShowcase data={data} copy={catalog.site.certificate} />);

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ||= function showModal() { this.open = true; };
  HTMLDialogElement.prototype.close ||= function close() { this.open = false; this.dispatchEvent(new Event("close")); };
});

describe("a certificate page", () => {
  // The provider's pages show an advert for the course to visitors, and no certificate.
  it.each(catalog.certificates.map((certificate) => [certificate.slug, certificate]))("%s opens its own certificate, large, on the page", async (_, certificate) => {
    show(certificate);
    fireEvent.click(screen.getByRole("button", { name: `Open ${certificate.courseTitle} certificate` }));
    const dialog = await screen.findByRole("dialog", { hidden: true });
    const picture = certificate.assets.find(({ role }) => role === "certificate").url;
    expect(within(dialog).getByRole("img", { hidden: true })).toHaveAttribute("src", picture);
    expect(within(dialog).getByRole("link", { hidden: true, name: /PDF/ })).toHaveAttribute("href", certificate.certificatePdfUrl);
  });

  it("opens it from the button under the title too", async () => {
    show(catalog.certificates[1]);
    fireEvent.click(screen.getByRole("button", { name: "View Certificate" }));
    expect(await screen.findByRole("dialog", { hidden: true })).toBeInTheDocument();
  });

  it("copies the address of this page", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const [certificate] = catalog.certificates;
    show(certificate);
    fireEvent.click(screen.getByRole("button", { name: "Copy certificate link" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(`${window.location.origin}${certificate.route}`));
    delete navigator.clipboard;
  });

  it("names the provider's page for what it is", () => {
    const [certificate] = catalog.certificates;
    show(certificate);
    expect(screen.getByRole("link", { name: "Course page on NxtWave" })).toHaveAttribute("href", certificate.certificateUrl);
  });
});
