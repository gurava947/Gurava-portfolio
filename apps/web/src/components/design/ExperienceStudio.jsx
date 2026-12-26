import "../../styles/settings-studio.css";
import { useMemo, useState } from "react";
import "../../styles/design-studio.css";
import { PORTFOLIO } from "../../data/portfolio";
import { DESIGN_GROUPS, completeDesign } from "../../hooks/useTheme";
import { designFromParam } from "../../utils/designCode";
import { showToast } from "@portfolio/ui/toast";
import HeroStack from "../home/HeroStack";
import DesignPanels from "./DesignPanels";
import DesignToolbar from "./DesignToolbar";
import HeroSketch from "./HeroSketch";
import SavedDesigns from "./SavedDesigns";

// The first thing on the settings page. Every change applies to the whole site at once.
export default function ExperienceStudio({ sharedDesign, onOpenSection, ...design }) {
  const { settings, onApply, onSettings } = design;
  const [answered, setAnswered] = useState(false);
  const shared = useMemo(() => (sharedDesign ? designFromParam(sharedDesign, DESIGN_GROUPS) : null), [sharedDesign]);
  const [firstName, lastName] = PORTFOLIO.hero.name;
  const { hero } = settings.experience;
  const layered = ["stack", "ring", "deck"].includes(hero);

  return (
    <section className="design-studio" aria-label="Site design">
      {shared && !answered && (
        <div className="design-offer" role="region" aria-label="Shared design">
          <p>This link carries a design. Using it replaces the design you have now.</p>
          <button
            type="button"
            onClick={() => {
              onApply(completeDesign(shared));
              setAnswered(true);
              showToast("Design applied");
            }}
          >
            Use this design
          </button>
          <button type="button" onClick={() => setAnswered(true)}>Keep mine</button>
        </div>
      )}
      <DesignToolbar {...design}>
        <button type="button" aria-pressed={settings.dock} onClick={() => onSettings({ dock: !settings.dock })}>
          {settings.dock ? "Hide panel on pages" : "Show panel on pages"}
        </button>
      </DesignToolbar>
      <div className="design-columns">
        <div>
          <DesignPanels {...design} onOpenSection={onOpenSection} />
          <SavedDesigns settings={settings} onApply={onApply} />
        </div>
        <div className="design-preview folio-scope">
          {layered ? (
            <>
              <p className="design-preview-name hero-title" aria-hidden="true">
                {firstName} <span className="hero-word"><span className="folio-gradient-text">{lastName}</span></span>
              </p>
              <HeroStack layers={PORTFOLIO.stack} />
            </>
          ) : <HeroSketch hero={hero} words={PORTFOLIO.hero.name} count={300} />}
          <p className="design-hint">
            {settings.dock
              ? "Open any page. The design panel is at the bottom of the screen."
              : "To see changes on the real pages while you make them, choose Show panel on pages."}
          </p>
        </div>
      </div>
    </section>
  );
}
