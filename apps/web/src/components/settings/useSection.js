import { useState } from "react";
import { SETTINGS_SECTIONS } from "../../config/settingsCatalog";

const STORAGE_KEY = "settings-section";
const find = (id) => SETTINGS_SECTIONS.find((section) => section.id === id);

function lastOpened() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

// The section that is open. The page and the panel on the pages remember the same one, for as long as the tab
// is open. `search` is the page's address, which can ask for one: /settings?section=cards.
export function useSection(search = "") {
  const [section, setSection] = useState(() => (
    find(new URLSearchParams(search).get("section")) || find(lastOpened()) || SETTINGS_SECTIONS[0]
  ));
  const open = (id) => {
    setSection(find(id));
    try {
      window.sessionStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Without storage the section is only forgotten when the page is left.
    }
  };
  return [section, open];
}
