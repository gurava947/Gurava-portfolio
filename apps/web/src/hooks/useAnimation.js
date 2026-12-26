import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { DEFAULT_EXPERIENCE, isAnimationOn } from "../config/experience";

export const ExperienceContext = createContext(DEFAULT_EXPERIENCE);

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange) {
  const query = window.matchMedia?.(REDUCED_MOTION);
  if (!query?.addEventListener) return () => {};
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const readReducedMotion = () => Boolean(window.matchMedia?.(REDUCED_MOTION)?.matches);
// The prerendered page is built without knowing the device. React starts from the same answer and
// then corrects it, so the two always match while the page comes alive.
const assumeMotion = () => false;

// Whether one animation type may run: it is switched on in the design, and the visitor's device has
// not asked for less motion. CSS makes the same check with [data-anim~="id"] and a media query.
export function useAnimation(id) {
  const experience = useContext(ExperienceContext);
  const reduced = useSyncExternalStore(subscribeReducedMotion, readReducedMotion, assumeMotion);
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
