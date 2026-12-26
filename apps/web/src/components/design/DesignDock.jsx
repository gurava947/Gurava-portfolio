import { useState } from "react";
import "../../styles/design-studio.css";
import DesignPanels from "./DesignPanels";
import DesignToolbar from "./DesignToolbar";

// The design controls on top of the real pages. Only someone who switches it on in Settings sees it.
export default function DesignDock(design) {
  const [open, setOpen] = useState(true);
  return (
    <aside className={`design-dock${open ? " is-open" : ""}`} aria-label="Design panel">
      <div className="design-dock-bar">
        <button type="button" aria-expanded={open} aria-controls="design-dock-body" onClick={() => setOpen(!open)}>
          {open ? "Minimise" : "Design"}
        </button>
        {open && <button type="button" onClick={() => design.onSettings({ dock: false })}>Close panel</button>}
      </div>
      <div className="design-dock-body" id="design-dock-body" hidden={!open}>
        <DesignToolbar {...design} />
        <DesignPanels {...design} />
      </div>
    </aside>
  );
}
