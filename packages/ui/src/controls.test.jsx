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

  describe("on a phone", () => {
    const at = (clientY, clientX = 50) => ({ touches: [{ clientX, clientY }] });
    let onClose;
    const openSheet = (content = "Choices") => {
      vi.stubGlobal("matchMedia", () => ({ matches: true }));
      document.documentElement.dataset.reducedMotion = "true";
      onClose = vi.fn();
      render(<Dialog title="Filters" onClose={onClose}>{content}</Dialog>);
      act(() => { vi.runAllTimers(); });
      return screen.getByRole("dialog", { name: "Filters" });
    };
    afterEach(() => { delete document.documentElement.dataset.reducedMotion; });

    it("closes when it is pulled down far enough, wherever the finger is", () => {
      const sheet = openSheet();
      const words = screen.getByText("Choices");
      fireEvent.touchStart(words, at(100));
      fireEvent.touchMove(words, at(120));
      expect(sheet.style.transform).toBe("translateY(20px)");
      fireEvent.touchEnd(words, { touches: [] });
      expect(sheet.style.transform).toBe("");
      expect(onClose).not.toHaveBeenCalled();
      fireEvent.touchStart(words, at(100));
      fireEvent.touchMove(words, at(240));
      fireEvent.touchEnd(words, { touches: [] });
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    // fireEvent gives back false when the browser was told not to act, here: not to scroll the page behind.
    it("keeps the page behind it still", () => {
      const sheet = openSheet();
      fireEvent.touchStart(sheet, at(300));
      expect(fireEvent.touchMove(sheet, at(200))).toBe(false);
      fireEvent.touchEnd(sheet, { touches: [] });
      expect(fireEvent.wheel(sheet, { deltaY: 90 })).toBe(false);
      expect(onClose).not.toHaveBeenCalled();
    });

    // The browser reads this before any script runs, so a busy phone cannot scroll the page behind either.
    it("tells the browser when there is nothing in it to scroll", () => {
      const sheet = openSheet();
      expect(sheet.dataset.fits).toBe("");
      Object.defineProperties(sheet, { scrollHeight: { value: 1200 }, clientHeight: { value: 600 } });
      act(() => { window.dispatchEvent(new Event("resize")); });
      expect(sheet.dataset.fits).toBeUndefined();
    });

    it("still scrolls its own long content, and is only pulled from the top of it", () => {
      const sheet = openSheet(<p>Many choices</p>);
      sheet.style.overflowY = "auto";
      Object.defineProperties(sheet, { scrollHeight: { value: 1200 }, clientHeight: { value: 600 } });
      const words = screen.getByText("Many choices");
      fireEvent.touchStart(words, at(300));
      expect(fireEvent.touchMove(words, at(200))).toBe(true);
      fireEvent.touchEnd(words, { touches: [] });
      sheet.scrollTop = 200;
      fireEvent.touchStart(words, at(300));
      expect(fireEvent.touchMove(words, at(500))).toBe(true);
      expect(sheet.style.transform).toBe("");
      fireEvent.touchEnd(words, { touches: [] });
      expect(onClose).not.toHaveBeenCalled();
    });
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
  afterEach(() => { vi.unstubAllGlobals(); delete window.folioReady; document.body.innerHTML = ""; });

  it("draws signs over the letters without moving a word", () => {
    const frames = [];
    vi.stubGlobal("requestAnimationFrame", (callback) => frames.push(callback));
    const { container } = render(<h1><Decode text="My projects" /></h1>);
    const play = container.querySelector("[aria-hidden]");
    act(() => frames.shift()(1000));
    act(() => frames.shift()(1200));
    // The real letters hold every place, so a wide sign cannot push the line into a second one.
    expect(play.textContent).toBe("My projects");
    expect(play.querySelectorAll("[data-sign]").length).toBeGreaterThan(3);
    expect(screen.getByRole("heading", { name: "My projects" })).toBeTruthy();
    act(() => frames.shift()(3000));
    expect(play.textContent).toBe("");
  });

  it("leaves words alone that the visitor has been reading since the page arrived", () => {
    const frames = [];
    vi.stubGlobal("requestAnimationFrame", (callback) => frames.push(callback));
    const arrived = document.createElement("div");
    arrived.dataset.page = "/";
    document.body.append(arrived);
    render(<Decode text="Projects" />, { container: arrived });
    expect(frames).toHaveLength(0);
    window.folioReady = true;
    render(<Decode text="Resume" />, { container: arrived.appendChild(document.createElement("div")) });
    expect(frames).toHaveLength(1);
  });
});
