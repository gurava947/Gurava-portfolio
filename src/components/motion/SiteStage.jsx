import { lazy, Suspense, useMemo, useState } from "react";
import { resolveThree3dPalette } from "../../config/three3d";
import { useAnimation } from "../../hooks/useAnimation";
import { useFirstUse } from "../../hooks/useFirstUse";

const Three3DStage = lazy(() => import("../Three3DStage"));

const isSmall = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(max-width: 767.98px)")?.matches);

// The 3D scene behind every page. It loads after the first sign of use, and not at all when WebGL is
// switched off in the design or the device asks for less motion.
export default function SiteStage({ settings, projects }) {
  const enabled = useAnimation("webgl");
  const morph = useAnimation("morph");
  const particles = useAnimation("particle");
  const used = useFirstUse();
  const [small] = useState(isSmall);
  const { form, hero, lights } = settings.experience;
  const resting = { orb: "sphere", lights: "halo" }[hero] || "core";
  // With the project lights on, the sculpture is only for the sections that give it a place of its own.
  // On a phone the lights draw those already, so the 3D engine stays unloaded.
  const shared = lights !== "off" && particles && form === "auto" && settings.three3d.style === "sculpture";
  const palette = useMemo(() => resolveThree3dPalette(settings.three3d, {
    primary: settings.primary,
    secondary: settings.secondary,
    accent: settings.accent,
    mode: settings.mode,
  }), [settings.three3d, settings.primary, settings.secondary, settings.accent, settings.mode]);

  if (!enabled || !used || (shared && small)) return null;
  return (
    <Suspense fallback={null}>
      <Three3DStage
        settings={settings.three3d}
        projects={projects}
        palette={palette}
        reducedMotion={settings.reducedMotion}
        form={form === "auto" && !morph ? resting : form}
        restBetween={shared}
        observeSurfaces
      />
    </Suspense>
  );
}
