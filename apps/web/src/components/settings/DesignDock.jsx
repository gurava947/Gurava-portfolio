import "../../styles/settings.css";
import { startTransition, useRef, useState } from "react";
import Icon from "@portfolio/ui/Icon";
import StudioSelect from "@portfolio/ui/StudioSelect";
import { SETTINGS_SECTIONS } from "../../config/settingsCatalog";
import SettingsSection from "./SettingsSection";
import SettingsTools from "./SettingsTools";
import { useSection } from "./useSection";

const OPTIONS = SETTINGS_SECTIONS.map(({ id, label }) => ({ value: id, label }));
// Shorter than this is a tap, not a pull.
const PULL_PX = 12;

// Pulling the handle down folds the sheet, pulling it up opens it. The sheet follows the finger until then.
function usePull(sheet, onPull) {
  const pull = useRef(null);
  const end = () => {
    if (!pull.current) return;
    const { by } = pull.current;
    pull.current = null;
    sheet.current.style.removeProperty("transform");
    if (Math.abs(by) >= PULL_PX) onPull(by < 0);
  };
  return {
    onPointerDown: (event) => {
      pull.current = { from: event.clientY, by: 0 };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    onPointerMove: (event) => {
      if (!pull.current) return;
      pull.current.by = event.clientY - pull.current.from;
      sheet.current.style.transform = `translateY(${Math.max(0, pull.current.by)}px)`;
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
}

// The settings on top of the real pages: a panel at the side, on a phone a sheet from the bottom. Only someone
// who chose "See on a page" gets it.
export default function DesignDock({ theme, catalog }) {
  const [open, setOpen] = useState(true);
  const [section, openSection] = useSection();
  const sheet = useRef(null);
  // A pull ends with a click on the handle, which would undo it.
  const pulled = useRef(false);
  const handle = usePull(sheet, (up) => {
    pulled.current = true;
    setOpen(up);
  });
  const toggle = () => {
    if (pulled.current) pulled.current = false;
    else setOpen(!open);
  };

  return (
    <aside className={`settings-dock${open ? " is-open" : ""}`} aria-label="Design panel" ref={sheet}>
      <header className="settings-dock-bar">
        <button type="button" className="settings-dock-handle" aria-expanded={open} aria-controls="settings-dock-body" onClick={toggle} {...handle}>
          <i aria-hidden="true" />
          Design panel
        </button>
        <button type="button" className="ui-round" aria-label="Close the panel" onClick={() => theme.change({ dock: false })}><Icon name="close" /></button>
      </header>
      <div className="settings-dock-body" id="settings-dock-body" hidden={!open}>
        <SettingsTools theme={theme} />
        <StudioSelect id="settings-dock-section" label="Section" value={section.id} options={OPTIONS} onChange={(id) => startTransition(() => openSection(id))} />
        <div key={section.id}><SettingsSection section={section} theme={theme} catalog={catalog} /></div>
      </div>
    </aside>
  );
}
