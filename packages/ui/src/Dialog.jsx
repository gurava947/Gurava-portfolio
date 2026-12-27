import { useEffect, useId, useRef } from "react";
import Icon from "./Icon";
import { afterNextPaint, animates } from "./motion";

// How far, or how fast in pixels a millisecond, a sheet is pulled down to close it.
const PULL_TO_CLOSE = 90;
const FLICK = 0.5;
const CLOSE_MS = 260;

// Whether something between `from` and the window can still scroll that way (-1 up, 1 down).
function canScroll(from, sheet, way) {
  for (let node = from; node; node = node === sheet ? null : node.parentElement) {
    const left = node.scrollHeight - node.clientHeight;
    if (left < 2 || !/auto|scroll/.test(getComputedStyle(node).overflowY)) continue;
    if (way < 0 ? node.scrollTop > 0 : node.scrollTop < left - 1) return true;
  }
  return false;
}

// Keeps the page behind an open window where it is, and lets a finger pull a phone's sheet down from any
// place on it. <dialog> does neither. Stopping the touch costs nothing, while an `overflow: hidden` on the
// page would lay all of it out again. The listeners cannot be React's, because those may not stop a scroll.
function holdPage(sheet, close) {
  let touch = null;
  const onStart = (event) => {
    const [{ clientX: x, clientY: y }] = event.touches;
    // Two fingers zoom, and a slider follows its own finger.
    const free = event.touches.length > 1 || event.target.closest('input[type="range"]');
    touch = free ? null : { x, y, at: event.timeStamp, by: 0, way: "" };
  };
  const onMove = (event) => {
    if (!touch) return;
    const down = event.touches[0].clientY - touch.y;
    const across = event.touches[0].clientX - touch.x;
    if (!touch.way) {
      if (canScroll(event.target, sheet, down > 0 ? -1 : 1)) touch.way = "scroll";
      else if (down > Math.abs(across) && window.matchMedia?.("(max-width: 767.98px)").matches) touch.way = "pull";
      else touch.way = "hold";
    }
    if (touch.way === "scroll") return;
    if (event.cancelable) event.preventDefault();
    if (touch.way !== "pull") return;
    touch.by = Math.max(0, down);
    sheet.dataset.pulled = "";
    sheet.style.transform = `translateY(${touch.by}px)`;
  };
  const onEnd = (event) => {
    if (touch?.way !== "pull") return;
    const { by, at } = touch;
    touch = null;
    delete sheet.dataset.pulled;
    sheet.style.transform = "";
    if (event.type === "touchend" && (by > PULL_TO_CLOSE || (by > 24 && by / (event.timeStamp - at) > FLICK))) close();
  };
  const onWheel = (event) => {
    if (!event.ctrlKey && !canScroll(event.target, sheet, Math.sign(event.deltaY))) event.preventDefault();
  };
  // The browser itself holds a sheet with nothing to scroll (controls.css). It decides that before the
  // listeners above get their turn, which on a busy phone is too late.
  const fit = () => sheet.toggleAttribute("data-fits", sheet.scrollHeight - sheet.clientHeight < 2);
  const size = window.ResizeObserver && new ResizeObserver(fit);
  size?.observe(sheet);
  if (sheet.firstElementChild) size?.observe(sheet.firstElementChild);
  window.addEventListener("resize", fit);
  fit();
  const listeners = { touchstart: onStart, touchmove: onMove, touchend: onEnd, touchcancel: onEnd, wheel: onWheel };
  Object.entries(listeners).forEach(([type, run]) => sheet.addEventListener(type, run, { passive: false }));
  return () => {
    size?.disconnect();
    window.removeEventListener("resize", fit);
    Object.entries(listeners).forEach(([type, run]) => sheet.removeEventListener(type, run));
  };
}

// A window over the page. It rises tilted and lies flat; on a phone it is a sheet that can be pulled down.
// `footer` can be a function: it is given what closes the window.
// The browser's own <dialog> keeps the focus inside, closes on Escape and hides the page behind it.
export default function Dialog({ title, note, onClose, className = "", children, footer }) {
  const node = useRef(null);
  const titleId = useId();

  // Opening it restyles the whole page behind it, so the button shows it was pressed first.
  useEffect(() => {
    afterNextPaint(() => {
      if (node.current && !node.current.open) node.current.showModal?.();
    });
  }, []);
  const close = () => node.current.close();
  useEffect(() => holdPage(node.current, close), []);

  return (
    <dialog
      ref={node}
      className={`ui-dialog ${className}`.trim()}
      aria-labelledby={titleId}
      // It stays in the page until the closing movement has played.
      onClose={() => (animates("modal") ? window.setTimeout(onClose, CLOSE_MS) : onClose())}
      onClick={(event) => event.target === node.current && close()}
    >
      <div className="ui-dialog-body">
        <header className="ui-dialog-head">
          <div>
            <h2 id={titleId}>{title}</h2>
            {note && <p>{note}</p>}
          </div>
          <button type="button" className="ui-round" onClick={close} aria-label="Close">
            <Icon name="close" />
          </button>
        </header>
        <div className="ui-dialog-content">{children}</div>
        {footer && <footer className="ui-dialog-foot">{typeof footer === "function" ? footer(close) : footer}</footer>}
      </div>
    </dialog>
  );
}
