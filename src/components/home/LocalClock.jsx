import { useEffect, useMemo, useState } from "react";

// The time where I am, so someone abroad knows whether to expect a quick answer.
export default function LocalClock({ place, timeZone }) {
  const [now, setNow] = useState(() => new Date());
  const format = useMemo(() => new Intl.DateTimeFormat("en-IN", {
    timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }), [timeZone]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <p className="local-clock">
      <span>Local time in {place}</span>
      <time dateTime={now.toISOString()}>{format.format(now)}</time>
    </p>
  );
}
