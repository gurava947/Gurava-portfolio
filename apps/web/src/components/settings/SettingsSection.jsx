import { ANIMATION_IDS } from "../../config/experience";
import DesignGallery from "./DesignGallery";
import SettingsRows, { fill } from "./SettingsRows";

// Everything one section offers. The settings page and the panel on the pages both draw it.
export default function SettingsSection({ section, theme, catalog }) {
  const { design, settings, change } = theme;
  if (section.id === "designs") return <DesignGallery theme={theme} />;

  const counts = {
    projects: catalog.counts.projects,
    certificates: catalog.counts.certificates,
    collections: catalog.collections.length,
    animations: ANIMATION_IDS.length - design.experience.off.length,
  };
  return section.groups.map(({ title, note, rows }, index) => (
    <section className="settings-group" key={title || index} aria-label={title}>
      {title && <header><h3>{title}</h3>{note && <p>{fill(note, counts)}</p>}</header>}
      <SettingsRows rows={rows} design={design} settings={settings} counts={counts} change={change} />
    </section>
  ));
}
