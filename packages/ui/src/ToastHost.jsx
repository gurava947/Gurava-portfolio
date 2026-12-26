import { useEffect, useState } from "react";
import Icon from "./Icon";
import { onToast } from "./toast";

// A message with a button stays longer: reaching the button takes time.
const VISIBLE_MS = 4000;
const WITH_ACTION_MS = 8000;

export default function ToastHost() {
  const [toast, setToast] = useState(null);

  useEffect(() => onToast(setToast), []);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), toast.action ? WITH_ACTION_MS : VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // The status region is always in the page, because a screen reader only announces changes to a
  // region it already knows about.
  return (
    <div className="toast-host" role="status">
      {toast && (
        <div className="toast" key={toast.id} data-tone={toast.tone} data-long={toast.action ? "" : undefined}>
          {toast.tone && <Icon name={toast.tone === "bad" ? "alert" : "check"} />}
          <p>{toast.text}</p>
          {toast.action && (
            <button type="button" onClick={() => { toast.action.run(); setToast(null); }}>{toast.action.label}</button>
          )}
        </div>
      )}
    </div>
  );
}
