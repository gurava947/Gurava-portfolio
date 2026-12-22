import { useEffect, useState } from "react";
import { onToast } from "../../utils/toast";

const VISIBLE_MS = 4000;

export default function ToastHost() {
  const [toast, setToast] = useState(null);

  useEffect(() => onToast(setToast), []);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // The status region is always in the page, because a screen reader only announces changes to a
  // region it already knows about.
  return (
    <div className="toast-host" role="status">
      {toast && <p className="toast" key={toast.id}>{toast.text}</p>}
    </div>
  );
}
