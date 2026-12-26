import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Segments, Slider, Switch } from "./controls";
import Decode from "./Decode";
import Dialog from "./Dialog";
import SearchField from "./SearchField";
import ToastHost from "./ToastHost";
import { showToast } from "./toast";

const SIZES = [{ id: "s", label: "Small" }, { id: "m", label: "Medium" }, { id: "l", label: "Large" }];

function Chooser({ onChange }) {
  const [value, setValue] = useState("s");
  return <Segments label="Size" options={SIZES} value={value} onChange={(next) => { setValue(next); onChange(next); }} />;
}

describe("Segments", () => {
  afterEach(() => { delete Element.prototype.animate; });

  it("says which choice is on and slides the pill to a new one", async () => {
    const onChange = vi.fn();
    const animate = vi.fn();
    Element.prototype.animate = animate;
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function rect() {
      const left = this.textContent === "Large" ? 200 : 0;
      return { left, top: 0, width: 100, height: 40 };
    });
    render(<Chooser onChange={onChange} />);
    expect(animate).not.toHaveBeenCalled();

    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Large" })); });
    expect(onChange).toHaveBeenCalledWith("l");
    expect(screen.getByRole("button", { name: "Large" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Small" }).getAttribute("aria-pressed")).toBe("false");
    expect(animate).toHaveBeenCalledTimes(1);
    const [frames, options] = animate.mock.calls[0];
    expect(frames[0].transform).toBe("translate(-200px, 0px) scale(1, 1)");
    expect(options).toMatchObject({ duration: 200, pseudoElement: "::before" });
    vi.restoreAllMocks();
  });
});

describe("Slider and Switch", () => {
  it("takes a usual value in one tap", () => {
    const onChange = vi.fn();
    render(<Slider label="Corners" value={22} range={{ min: 0, max: 40, step: 2 }} unit="px" steps={[{ label: "Square", value: 0 }, { label: "Soft", value: 22 }]} onChange={onChange} />);
    const usual = screen.getByRole("group", { name: "Corners, usual values" });
    expect(within(usual).getByRole("button", { name: "Soft" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(within(usual).getByRole("button", { name: "Square" }));
    expect(onChange).toHaveBeenCalledWith(0);
    fireEvent.change(screen.getByRole("slider", { name: "Corners" }), { target: { value: "30" } });
    expect(onChange).toHaveBeenLastCalledWith(30);
  });

  it("switches", async () => {
    const onChange = vi.fn();
    render(<Switch label="Grain" checked={false} onChange={onChange} />);
    await act(async () => { fireEvent.click(screen.getByRole("switch", { name: "Grain" })); });
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("SearchField", () => {
  const OFFERS = [{ id: "a", label: "Todo list" }, { id: "b", label: "Tour page" }];
  function Search({ onPick }) {
    const [value, setValue] = useState("");
    return <SearchField label="Search projects" value={value} onChange={setValue} offers={value ? OFFERS : []} onPick={onPick} />;
  }

  it("offers what fits, and takes one from the keyboard", () => {
    const onPick = vi.fn();
    render(<Search onPick={onPick} />);
    const input = screen.getByRole("combobox", { name: "Search projects" });
    expect(screen.queryByRole("option")).toBeNull();
    fireEvent.change(input, { target: { value: "to" } });
    expect(screen.getAllByRole("option")).toHaveLength(2);
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: "Tour page" }).id);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onPick).toHaveBeenCalledWith(OFFERS[1]);
    expect(screen.queryByRole("option")).toBeNull();
  });

  it("closes the offers with Escape, then empties the box", () => {
    render(<Search onPick={vi.fn()} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "to" } });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("option")).toBeNull();
    expect(input.value).toBe("to");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.value).toBe("");
  });

  it("clears with a button and keeps the focus in the box", () => {
    render(<Search onPick={vi.fn()} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "to" } });
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByRole("combobox").value).toBe("");
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });
});

describe("Dialog", () => {
  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", (callback) => { callback(); return 0; });
    vi.useFakeTimers();
    HTMLDialogElement.prototype.showModal = function showModal() { this.open = true; };
    HTMLDialogElement.prototype.close = function close() { this.open = false; this.dispatchEvent(new Event("close")); };
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it("opens over the page and leaves after its closing movement", () => {
    const onClose = vi.fn();
    render(<Dialog title="How InChat works" onClose={onClose}>Steps</Dialog>);
    act(() => { vi.runAllTimers(); });
    const dialog = screen.getByRole("dialog", { name: "How InChat works" });
    expect(dialog.open).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(dialog.open).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
    act(() => { vi.runAllTimers(); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes when a phone pulls it down far enough", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    document.documentElement.dataset.reducedMotion = "true";
    const onClose = vi.fn();
    render(<Dialog title="Filters" onClose={onClose}>Choices</Dialog>);
    act(() => { vi.runAllTimers(); });
    const head = screen.getByRole("heading", { name: "Filters" }).closest("header");
    // jsdom's own pointer events carry no position.
    const pull = (type, clientY) => fireEvent(head, new MouseEvent(type, { bubbles: true, clientY }));
    pull("pointerdown", 100);
    pull("pointermove", 140);
    pull("pointerup", 140);
    expect(onClose).not.toHaveBeenCalled();
    pull("pointerdown", 100);
    pull("pointermove", 240);
    pull("pointerup", 240);
    expect(onClose).toHaveBeenCalledTimes(1);
    delete document.documentElement.dataset.reducedMotion;
  });
});

describe("ToastHost", () => {
  it("shows one message, and its button takes the change back", () => {
    const run = vi.fn();
    render(<ToastHost />);
    act(() => showToast("Design deleted", { tone: "good", action: { label: "Undo", run } }));
    expect(screen.getByRole("status").textContent).toContain("Design deleted");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(run).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status").textContent).toBe("");
  });
});

describe("Decode", () => {
  it("keeps the real words in the page while the letters settle", () => {
    const frames = [];
    vi.stubGlobal("requestAnimationFrame", (callback) => frames.push(callback));
    const { container } = render(<h1><Decode text="Projects" /></h1>);
    const play = container.querySelector("[aria-hidden]");
    act(() => frames.shift()(1000));
    act(() => frames.shift()(1200));
    expect(play.textContent).toHaveLength(8);
    expect(play.textContent).not.toBe("Projects");
    expect(screen.getByRole("heading", { name: "Projects" })).toBeTruthy();
    act(() => frames.shift()(3000));
    expect(play.textContent).toBe("");
    vi.unstubAllGlobals();
  });
});
