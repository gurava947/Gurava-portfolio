import { useState } from "react";
import ExperienceStudio from "./design/ExperienceStudio";
import CardStudio from "./CardStudio";

export default function SettingsPage({ site, catalog, theme, resume, design, previewProject, previewProjects, projects, palette, sharedDesign }) {
  const { settings } = theme;
  // A new object each time, so asking for the same section twice scrolls to it twice.
  const [wanted, setWanted] = useState(null);
  return (
    <main className="settings-page">
      <header className="settings-page-heading">
        <p className="settings-page-eyebrow">Portfolio preferences</p>
        <h1>{site.profile.cardStudio?.title || "Design settings"}</h1>
        <p>Changes show straight away and stay in this browser. Copy a design to make it the one every visitor sees.</p>
      </header>
      <span className="lights-rule" data-lights="line" aria-hidden="true" />
      <ExperienceStudio {...design} onOpenSection={(section) => setWanted({ section })} sharedDesign={sharedDesign} />
      <h2 className="settings-page-subheading">Cards, shelves and pages</h2>
      <div className="settings-workbench">
        <CardStudio
          settings={settings.cardUI}
          onApply={(cardUI, loader) => {
            theme.updateCardUISettings(cardUI);
            theme.updateLoaderSettings(loader);
          }}
          themeMode={settings.mode}
          previewProject={previewProject}
          previewProjects={previewProjects}
          previewCertificates={catalog.certificates}
          copy={site.profile.cardStudio}
          loaderSettings={settings.loader}
          layoutSettings={settings.layout}
          onLayoutApply={theme.updateLayoutSettings}
          effectsSettings={settings.effects}
          onEffectsApply={theme.updateCardEffectsSettings}
          motionSettings={settings.motion}
          onMotionApply={theme.updateShelfMotionSettings}
          shelf3dSettings={settings.shelf3d}
          onShelf3dApply={theme.updateShelf3dSettings}
          featureRailSettings={settings.featureRail}
          onFeatureRailChange={theme.updateFeatureRailSettings}
          three3dSettings={settings.three3d}
          onThree3dApply={theme.updateThree3dSettings}
          three3dPalette={palette}
          reducedMotion={settings.reducedMotion}
          lookSettings={settings.look}
          onLookApply={theme.updateSiteLookSettings}
          shelfCollections={catalog.collections}
          shelfProjects={projects}
          resumeProjectLayout={resume.projectLayout}
          onResumeProjectLayoutChange={resume.setProjectLayout}
          resumeProjectDensity={resume.projectDensity}
          onResumeProjectDensityChange={resume.setProjectDensity}
          resumeLayoutMode={resume.layoutMode}
          onResumeLayoutModeChange={resume.setLayoutMode}
          resumeSurface={resume.surface}
          onResumeSurfaceChange={resume.setSurface}
          wanted={wanted}
        />
      </div>
    </main>
  );
}
