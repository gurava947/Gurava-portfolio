import { useState } from "react";
import { usePointerVars } from "./usePointerVars";

// A full-stack app drawn as five glass trays. Choosing a tray pulls it forward and says how that layer
// was used in a real project. The lights on the front run top to bottom, like a request.
export default function HeroStack({ layers }) {
  const [activeId, setActiveId] = useState(layers[0].id);
  const active = layers.find((layer) => layer.id === activeId) || layers[0];
  const pointer = usePointerVars();

  return (
    <div className="hero-stack" {...pointer}>
      <div className="hero-stack-view">
        <ol className="hero-stack-trays" aria-label="Layers of an app I can build">
          {layers.map((layer, index) => (
            <li
              key={layer.id}
              className={`hero-tray${layer.id === active.id ? " is-active" : ""}`}
              style={{ "--tray": index }}
            >
              <span className="hero-tray-top" aria-hidden="true" />
              <span className="hero-tray-side" aria-hidden="true" />
              <button
                type="button"
                className="hero-tray-front"
                aria-pressed={layer.id === active.id}
                onClick={() => setActiveId(layer.id)}
              >
                <span className="hero-tray-label">{layer.label}</span>
                <span className="hero-tray-tools">{layer.tools.join(", ")}</span>
                <span className="hero-tray-light" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="hero-stack-detail" aria-live="polite">
        <strong>{active.label}.</strong> {active.detail} <span>Used in {active.project}.</span>
      </p>
    </div>
  );
}
