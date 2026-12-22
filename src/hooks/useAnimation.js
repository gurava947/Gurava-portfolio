import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_EXPERIENCE, isAnimationOn } from "../config/experience";

export const ExperienceContext = createContext(DEFAULT_EXPERIENCE);

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function useSystemReducedMotion() {
  const [reduced, setReduced] = useState(() => Boolean(window.matchMedia?.(REDUCED_MOTION)?.matches));
  useEffect(() => {
    const query = window.matchMedia?.(REDUCED_MOTION);
    if (!query?.addEventListener) return undefined;
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

// Whether one animation type may run: it is switched on in the design, and the visitor's device has
// not asked for less motion. CSS makes the same check with [data-anim~="id"] and a media query.
export function useAnimation(id) {
  const experience = useContext(ExperienceContext);
  const reduced = useSystemReducedMotion();
  return !reduced && isAnimationOn(experience, id);
}

// True while the element is on screen, so loops can rest when nobody can see them.
export function useInView(ref, rootMargin = "0px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
