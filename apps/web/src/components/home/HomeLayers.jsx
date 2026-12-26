import { lazy, Suspense, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ExperienceContext, useAnimation } from "../../hooks/useAnimation";
import { readStageForms, subscribeStageForms } from "../../utils/stageForms";
import SplitWords from "@portfolio/ui/SplitWords";

const ParticleForm = lazy(() => import("../motion/ParticleForm"));

// The other heroes already show the same five layers.
export const showsLayers = (hero) => ["lights", "orb", "flow"].includes(hero);

// The layers of an app, one card each, with a particle shape beside them that turns into each layer in
// turn. While the section is pinned, scrolling moves through the cards: the invisible marks are spread
// down its height, and whichever one crosses the middle of the screen is the active layer. The 3D scene
// watches the same marks, and until it runs the project lights make the shape, or a small canvas does when
// they are switched off. When pinning is off this is a plain grid of cards (see video-look.css).
export default function HomeLayers({ copy }) {
  const { hero, lights } = useContext(ExperienceContext);
  const lit = useAnimation("particle") && lights !== "off";
  const inScene = useSyncExternalStore(subscribeStageForms, readStageForms, () => false);
  const [active, setActive] = useState(0);
  const marks = useRef(null);
  const layers = copy.stack;
  const shown = showsLayers(hero);

  useEffect(() => {
    if (!shown || !marks.current || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
      });
    }, { rootMargin: "-50% 0px -50% 0px" });
    [...marks.current.children].forEach((mark) => observer.observe(mark));
    return () => observer.disconnect();
  }, [shown]);

  if (!shown) return null;
  return (
    <section className="folio-section layer-tour" id="stack" aria-labelledby="stack-title" style={{ "--count": layers.length }}>
      <div className="layer-tour-marks" ref={marks} aria-hidden="true">
        {layers.map((layer, index) => (
          <span key={layer.id} data-index={index} data-three3d-surface="projects" data-three3d-form={layer.form} />
        ))}
      </div>
      <div className="layer-tour-view">
        <div className="container layer-tour-grid">
          <div className="layer-tour-shape" data-three3d-anchor data-lights={lit && !inScene ? "form" : undefined} data-lights-text={layers[active].form}>
            {!lit && <Suspense fallback={null}><ParticleForm form={layers[active].form} count={900} /></Suspense>}
          </div>
          <div className="layer-tour-main">
            <header className="folio-heading">
              <h2 id="stack-title"><SplitWords text={copy.stackTitle} /></h2>
              <p>{copy.stackNote}</p>
            </header>
            <div className="layer-tour-window">
              <ol className="layer-tour-cards" style={{ "--active": active }}>
                {layers.map((layer, index) => (
                  <li key={layer.id} className={index === active ? "is-active" : index < active ? "is-past" : undefined}>
                    <span className="layer-tour-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <h3>{layer.label}</h3>
                    <ul className="folio-chips">
                      {layer.tools.map((tool) => <li key={tool}>{tool}</li>)}
                    </ul>
                    <div className="layer-tour-detail">
                      <p>{layer.detail}</p>
                      <p>Used in {layer.project}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
