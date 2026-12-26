import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import AppGate from "./AppGate";

it("shows the shape of the page that is coming, with the chosen loading sign", () => {
  const { container } = render(<AppGate loader={{ enabled: true, style: "bar", labels: true }} />);
  expect(screen.getByRole("main")).toHaveAttribute("aria-busy", "true");
  expect(container.querySelectorAll(".ui-skeleton-cards i").length).toBeGreaterThan(2);
  expect(container.querySelector(".load-spinner-track")).not.toBeNull();
  // One message for screen readers, not two.
  expect(screen.getAllByRole("status")).toHaveLength(1);
  expect(screen.getByRole("status")).toHaveTextContent("Loading the projects");
});

it("keeps a message for screen readers when the loading sign is switched off", () => {
  render(<AppGate loader={{ enabled: false, labels: false }} />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading the projects");
});

it("says what went wrong and tries again", () => {
  const onRetry = vi.fn();
  render(<AppGate error="The project list did not arrive. Check your connection." onRetry={onRetry} />);
  expect(screen.getByRole("alert")).toHaveTextContent("Check your connection.");
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(onRetry).toHaveBeenCalled();
});
