import { useEffect, useRef } from "react";
import { useAnimation, useInView } from "../../hooks/useAnimation";

// A Lottie drawing of a message leaving an envelope. The player loads only when Contact is close, and
// the "light" build is the one that never calls eval, which this site's security policy blocks.
// Its colours come from the theme through the class names inside the animation file.
export default function MessageAnimation() {
  const holder = useRef(null);
  const enabled = useAnimation("lottie");
  const near = useInView(holder, "300px 0px");

  useEffect(() => {
    if (!enabled || !near) return undefined;
    let player = null;
    let cancelled = false;
    Promise.all([
      import("lottie-web/build/player/lottie_light"),
      import("../../data/message-animation.json"),
    ]).then(([lottie, animation]) => {
      if (cancelled) return;
      player = lottie.default.loadAnimation({
        container: holder.current,
        renderer: "svg",
        loop: true,
        autoplay: true,
        // The player writes into the object it is given, so it gets its own copy.
        animationData: structuredClone(animation.default),
      });
    }).catch(() => {
      // The drawing is decoration. Contact works the same without it.
    });
    return () => {
      cancelled = true;
      player?.destroy();
    };
  }, [enabled, near]);

  return enabled ? <div className="folio-message" ref={holder} aria-hidden="true" /> : null;
}
