import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { afterNextPaint, prefersReducedMotion } from "@portfolio/ui/motion";
import { isAnimationOn } from "../config/experience";
import { nameSharedTitle } from "../utils/sharedTitle";

const here = () => `${window.location.pathname}${window.location.search}`;
const isModified = (event) => event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0);
const isOwnPath = (value) => typeof value === "string" && value.startsWith("/") && !value.startsWith("//");

// Which page is open, and moving between pages without loading the site again. `experience` decides
// whether a page change is animated.
export function useRoute(experience) {
  const [route, setRoute] = useState(here);
  const leaving = useRef(false);
  const restore = useRef(null);

  const pathname = route.split(/[?#]/, 1)[0];
  const cameFrom = window.history.state?.appRoutePreviousPath;

  useEffect(() => {
    const onPopState = (event) => {
      const next = here();
      restore.current = { route: next, scrollY: Number(event.state?.appScrollY) || 0 };
      setRoute(next);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const scrollY = restore.current?.route === route ? restore.current.scrollY : 0;
    restore.current = null;
    window.scrollTo(0, scrollY);
  }, [route]);

  const navigate = (event, destination) => {
    // A click that asks for a new tab or window belongs to the browser.
    if (isModified(event)) return;
    event?.preventDefault();
    let url;
    try {
      url = new URL(destination, window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    const from = here();
    const next = `${url.pathname}${url.search}`;
    if (`${from}${window.location.hash}` === `${next}${url.hash}`) return;

    const update = () => {
      flushSync(() => {
        const state = window.history.state && typeof window.history.state === "object" ? window.history.state : {};
        window.history.replaceState({ ...state, appRoute: true, appScrollY: window.scrollY }, "", window.location.href);
        window.history.pushState({ appRoute: true, appRoutePreviousPath: from, appScrollY: 0 }, "", url.href);
        restore.current = null;
        setRoute(next);
      });
    };
    const pageOn = isAnimationOn(experience, "page");
    const sharedOn = isAnimationOn(experience, "shared");
    if (!document.startViewTransition || (!pageOn && !sharedOn) || prefersReducedMotion()) {
      update();
      return;
    }
    // The press is painted first. Changing the page costs more, so it starts right after that frame.
    if (leaving.current) return;
    leaving.current = true;
    const shared = sharedOn ? nameSharedTitle(event?.currentTarget, url.pathname) : null;
    afterNextPaint(() => {
      leaving.current = false;
      const transition = document.startViewTransition(async () => {
        update();
        await shared?.arrive();
      });
      transition?.finished?.finally(() => shared?.clear());
    });
  };

  const goBackTo = (event, fallback) => {
    if (isModified(event)) return;
    const previous = window.history.state?.appRoutePreviousPath;
    if (event && isOwnPath(previous) && previous !== here()) {
      event.preventDefault();
      window.history.back();
      return;
    }
    navigate(event, fallback);
  };

  return {
    path: pathname !== "/" ? pathname.replace(/\/+$/, "") : "/",
    search: route.slice(pathname.length),
    previousRoute: isOwnPath(cameFrom) ? cameFrom : "",
    navigate,
    goBackTo,
  };
}
