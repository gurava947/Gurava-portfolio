import { useEffect, useId, useRef } from "react";
import Icon from "./Icon";
import { afterNextPaint, animates } from "./motion";

const PULL_TO_CLOSE = 90;
const CLOSE_MS = 260;

// A window over the page. It rises tilted and lies flat; on a phone it is a sheet that can be pulled down.
// `footer` can be a function: it is given what closes the window.
// The browser's own <dialog> keeps the focus inside, closes on Escape and hides the page behind it.
export default function Dialog({ title, note, onClose, className = "", children, footer }) {
  const node = useRef(null);
  const pull = useRef(null);
  const titleId = useId();

  // Opening it restyles the whole page behind it, so the button shows it was pressed first.
  useEffect(() => {
    afterNextPaint(() => {
      if (node.current && !node.current.open) node.current.showModal?.();
    });
  }, []);
  const close = () => node.current.close();

  const onPointerDown = (event) => {
    if (!window.matchMedia?.("(max-width: 767.98px)").matches || event.target.closest("button")) return;
    pull.current = { from: event.clientY, by: 0 };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (!pull.current) return;
    pull.current.by = Math.max(0, event.clientY - pull.current.from);
    node.current.style.transform = `translateY(${pull.current.by}px)`;
  };
  const onPointerUp = () => {
    if (!pull.current) return;
    const { by } = pull.current;
    pull.current = null;
    node.current.style.transform = "";
    if (by > PULL_TO_CLOSE) close();
  };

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
        <header
          className="ui-dialog-head"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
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
