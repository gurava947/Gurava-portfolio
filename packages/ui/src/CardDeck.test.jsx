import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CardDeck from "./CardDeck";

const ITEMS = ["One", "Two", "Three"].map((title) => ({ id: title, title, note: `${title} note` }));
const deck = () => render(
  <CardDeck label="Projects" items={ITEMS} seconds={5} art={(item) => <i>{item.id}</i>}>
    {(item, isActive) => <h3 tabIndex={-1} data-deck-focus>{item.title}{isActive ? " open" : ""}</h3>}
  </CardDeck>
);
const openCard = () => document.querySelector('[data-state="active"] h3').textContent;
let see;

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback) { see = (isIntersecting) => act(() => callback([{ isIntersecting }])); }
    observe() {}
    disconnect() {}
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute("data-anim");
});

describe("CardDeck", () => {
  it("has every card's words in the page, and only the open one can be used", () => {
    deck();
    expect(screen.getAllByRole("heading", { level: 3, hidden: true })).toHaveLength(3);
    expect(document.querySelectorAll(".ui-deck-cards > li[inert]")).toHaveLength(2);
    expect(openCard()).toBe("One open");
    expect(document.querySelectorAll(".ui-deck-waiting > li:not([hidden])")).toHaveLength(2);
  });

  it("opens the small card that is pressed and moves the focus there", () => {
    deck();
    fireEvent.click(screen.getByRole("button", { name: /^Three/ }));
    expect(openCard()).toBe("Three open");
    expect(document.activeElement).toHaveTextContent("Three");
  });

  it("goes round with the arrows and leaves the focus on them", () => {
    deck();
    const previous = screen.getByRole("button", { name: "Previous" });
    previous.focus();
    fireEvent.click(previous);
    expect(openCard()).toBe("Three open");
    expect(document.activeElement).toBe(previous);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(openCard()).toBe("One open");
  });

  it("follows a finger, not a small touch", () => {
    deck();
    const stage = document.querySelector(".ui-deck-stage");
    const swipe = (from, to) => {
      fireEvent(stage, new MouseEvent("pointerdown", { bubbles: true, clientX: from }));
      fireEvent(stage, new MouseEvent("pointerup", { bubbles: true, clientX: to }));
    };
    swipe(200, 190);
    expect(openCard()).toBe("One open");
    swipe(200, 90);
    expect(openCard()).toBe("Two open");
    swipe(90, 200);
    expect(openCard()).toBe("One open");
  });

  it("stands still unless movement is wanted", () => {
    document.documentElement.setAttribute("data-anim", "hover fade");
    vi.useFakeTimers();
    deck();
    see(true);
    act(() => vi.advanceTimersByTime(20000));
    expect(openCard()).toBe("One open");
  });

  it("moves on by itself while it is in view, until it is touched", () => {
    document.documentElement.setAttribute("data-anim", "timeline");
    vi.useFakeTimers();
    deck();
    act(() => vi.advanceTimersByTime(6000));
    expect(openCard()).toBe("One open");
    see(true);
    act(() => vi.advanceTimersByTime(5000));
    expect(openCard()).toBe("Two open");
    fireEvent.click(screen.getByRole("button", { name: "Stop moving on by itself" }));
    act(() => vi.advanceTimersByTime(20000));
    expect(openCard()).toBe("Two open");
    expect(screen.getByRole("button", { name: "Move on by itself" })).toBeInTheDocument();
  });
});
