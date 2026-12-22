import { useEffect, useState } from "react";

// How the resume page is laid out. The first value of each list is what a new visitor sees.
const CHOICES = {
  projectLayout: { key: "practicefolio.resume-project-layout.v1", values: ["cards", "tree", "list"] },
  projectDensity: { key: "practicefolio.resume-project-density.v1", values: ["comfortable", "compact"] },
  layoutMode: { key: "practicefolio.resume-layout-mode.v1", values: ["cards", "tree", "horizontal"] },
  surface: { key: "practicefolio.resume-surface.v1", values: ["theme", "soft", "glass", "contrast"], initial: "soft" },
};

const initialValue = ({ values, initial = values[0] }) => initial;

function read(choice) {
  try {
    const saved = window.localStorage.getItem(choice.key);
    return choice.values.includes(saved) ? saved : initialValue(choice);
  } catch (error) {
    console.warn("Unable to read a saved resume presentation preference.", error);
    return initialValue(choice);
  }
}

// Whether this visitor sees the resume the way it is prerendered.
export const followsResumeDefaults = () => Object.values(CHOICES).every((choice) => read(choice) === initialValue(choice));

export function useResumeLayout() {
  const [projectLayout, setProjectLayout] = useState(() => read(CHOICES.projectLayout));
  const [projectDensity, setProjectDensity] = useState(() => read(CHOICES.projectDensity));
  const [layoutMode, setLayoutMode] = useState(() => read(CHOICES.layoutMode));
  const [surface, setSurface] = useState(() => read(CHOICES.surface));

  useEffect(() => {
    try {
      window.localStorage.setItem(CHOICES.projectLayout.key, projectLayout);
      window.localStorage.setItem(CHOICES.projectDensity.key, projectDensity);
      window.localStorage.setItem(CHOICES.layoutMode.key, layoutMode);
      window.localStorage.setItem(CHOICES.surface.key, surface);
    } catch (error) {
      console.warn("Unable to save resume presentation preferences.", error);
    }
  }, [layoutMode, projectDensity, projectLayout, surface]);

  return { projectLayout, setProjectLayout, projectDensity, setProjectDensity, layoutMode, setLayoutMode, surface, setSurface };
}
