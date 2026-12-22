import { useMemo } from "react";
import { resolveThree3dPalette } from "../../config/three3d";
import { useAnimation } from "../../hooks/useAnimation";
import Three3DStage from "../Three3DStage";

// The 3D scene behind every page. It loads after the first sign of use, and not at all when WebGL is
// switched off in the design or the device asks for less motion.
export default function SiteStage({ settings, projects }) {
  const enabled = useAnimation("webgl");
  const morph = useAnimation("morph");
  const { form, hero } = settings.experience;
  const resting = hero === "orb" ? "sphere" : "core";
  const palette = useMemo(() => resolveThree3dPalette(settings.three3d, {
    primary: settings.primary,
    secondary: settings.secondary,
    accent: settings.accent,
    mode: settings.mode,
  }), [settings.three3d, settings.primary, settings.secondary, settings.accent, settings.mode]);

  if (!enabled) return null;
  return (
    <Three3DStage
      settings={settings.three3d}
      projects={projects}
      palette={palette}
      reducedMotion={settings.reducedMotion}
      form={form === "auto" && !morph ? resting : form}
      observeSurfaces
      waitForUse
    />
  );
}
