import "../../styles/settings.css";
import { startTransition, useLayoutEffect, useRef } from "react";
import Icon from "@portfolio/ui/Icon";
import { useSlidingPill } from "@portfolio/ui/slidingPill";
import { showToast } from "@portfolio/ui/toast";
import { SETTINGS_SECTIONS, changedPaths, resetChanges, sectionPaths } from "../../config/settingsCatalog";
import PageHead from "../site/PageHead";
import SettingsPreview from "./SettingsPreview";
import SettingsSection from "./SettingsSection";
import SettingsTools from "./SettingsTools";
import SharedDesign from "./SharedDesign";
import { useSection } from "./useSection";

const isPlainClick = (event) => !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button);

export default function SettingsPage({ site, catalog, theme, projects, previewProjects, palette, search, onNavigate }) {
  const [section, openSection] = useSection(search);
  const list = useSlidingPill(section.id);
  const panel = useRef(null);
  const opened = useRef(section.id);
  const { design, settings, change } = theme;
  const isChanged = ({ groups }) => changedPaths(sectionPaths({ groups }), design).length > 0;
  const changed = isChanged(section);

  // A new section starts at its top, also when the last one was read halfway down.
  useLayoutEffect(() => {
    if (opened.current === section.id) return;
    opened.current = section.id;
    list.current?.querySelector('[aria-current="true"]')?.scrollIntoView?.({ block: "nearest", inline: "center" });
    if (panel.current?.getBoundingClientRect().top < 0) panel.current.scrollIntoView?.({ block: "start" });
  }, [list, section]);

  const open = (event, id) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    window.history.replaceState(window.history.state, "", `/settings?section=${id}`);
    startTransition(() => openSection(id));
  };
  const resetSection = () => {
    change(resetChanges(sectionPaths(section)));
    showToast(`${section.label} is back to the site's design`, { action: { label: "Undo", run: theme.undo } });
  };
  const seeOnPage = (event) => {
    change({ dock: true });
    onNavigate(event, section.page);
  };

  return (
    <main id="main" className="settings-page">
      <PageHead
        title={site.profile.cardStudio?.title || "Design settings"}
        lead="Every change shows at once and stays in this browser. To make a design the one all visitors see, copy it."
      >
        <SettingsTools theme={theme} />
      </PageHead>
      <div className="lab-workspace-wide">
        <SharedDesign search={search} theme={theme} />
        <div className="settings-shell">
          <nav className="settings-list" aria-label="Settings sections">
            <ul ref={list}>
              {SETTINGS_SECTIONS.map((item, index) => {
                const current = item.id === section.id;
                const own = isChanged(item);
                return (
                  <li key={item.id} style={{ "--step": index }}>
                    <a
                      href={`/settings?section=${item.id}`}
                      aria-current={current || undefined}
                      data-chosen={current}
                      aria-label={own ? `${item.label}, changed` : undefined}
                      onClick={(event) => open(event, item.id)}
                    >
                      <Icon name={item.icon} />
                      <span>{item.label}</span>
                      {own && <i aria-hidden="true" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <section className="settings-panel" ref={panel} aria-labelledby="settings-title">
            <header className="settings-panel-head">
              <h2 id="settings-title">{section.label}</h2>
              <button type="button" className="ui-button is-small" onClick={seeOnPage}>See on a page</button>
              {section.groups.length > 0 && (
                <button type="button" className="ui-button is-small" disabled={!changed} onClick={resetSection}>Reset this section</button>
              )}
            </header>
            <SettingsPreview
              key={section.id}
              section={section.id}
              settings={settings}
              palette={palette}
              projects={projects}
              previewProjects={previewProjects}
              collections={catalog.collections}
              certificates={catalog.certificates}
            />
            <div className="settings-panel-rows" key={`${section.id}-rows`}>
              <SettingsSection section={section} theme={theme} catalog={catalog} />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
