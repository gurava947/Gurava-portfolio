import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import CardRing from "./CardRing";

const items = ["One", "Two", "Three", "Four"].map((title) => ({ id: title, title }));
// The track starts 1000 px down the page and is 3000 px longer than the window.
const START = 1000;
const LENGTH = 3000;

const scrollTo = (y) => {
  window.scrollY = y;
  fireEvent.scroll(window);
};

beforeEach(() => {
  window.scrollY = 0;
  window.scrollTo = vi.fn(({ top }) => scrollTo(top));
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((run) => { run(0); return 0; });
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(() => LENGTH + window.innerHeight);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({ top: START - window.scrollY, left: 0, width: 800, height: LENGTH + window.innerHeight }));
});

const ring = () => render(<CardRing label="Projects" items={items} art={() => null}>{(item) => <><h3>{item.title}</h3><a href="/">Open {item.title}</a></>}</CardRing>);
const inFront = () => [...document.querySelectorAll(".ui-ring-cards > li")].filter((card) => !card.hasAttribute("inert")).map((card) => card.querySelector("h3").textContent);

it("has every card's words in the page and only the front one within reach", () => {
  ring();
  items.forEach(({ title }) => expect(screen.getByRole("heading", { name: title })).toBeInTheDocument());
  expect(inFront()).toEqual(["One"]);
});

it("brings the next card to the front as the page scrolls", () => {
  ring();
  scrollTo(START + LENGTH / 3);
  expect(inFront()).toEqual(["Two"]);
  scrollTo(START + LENGTH);
  expect(inFront()).toEqual(["Four"]);
});

it("scrolls to the card that is asked for and stops at both ends", () => {
  ring();
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: START + LENGTH / 3 }));
  expect(inFront()).toEqual(["Two"]);
  fireEvent.click(screen.getByRole("button", { name: "Four" }));
  expect(inFront()).toEqual(["Four"]);
  expect(screen.getByRole("button", { name: "Four" })).toHaveAttribute("aria-current", "true");
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
});
