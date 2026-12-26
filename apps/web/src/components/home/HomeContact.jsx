import { useEffect, useState } from "react";
import { showToast } from "@portfolio/ui/toast";
import Icon from "@portfolio/ui/Icon";
import ExternalLink from "@portfolio/ui/ExternalLink";
import HomeSection from "./HomeSection";
import LocalClock from "./LocalClock";
import MessageAnimation from "./MessageAnimation";

const DONE_MS = 2200;

// A line of light that opens into a doorway as it scrolls into view, with large letters in front of it.
// The heading right below says the same thing in full, so the letters are hidden from screen readers.
// The button in the doorway is a real one.
function Doorway({ text, email, action }) {
  return (
    <div className="doorway">
      <span className="doorway-frame" data-lights="door" aria-hidden="true"><i /></span>
      <p aria-hidden="true">{[...text].map((letter, index) => <span key={index} style={{ "--letter": index }}>{letter === " " ? "\u00a0" : letter}</span>)}</p>
      {email && <a className="ui-button is-primary ui-grow doorway-action" href={`mailto:${email}`}><Icon name="mail" /> {action}</a>}
    </div>
  );
}

export default function HomeContact({ copy, email, links }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), DONE_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      showToast(copy.copied, { tone: "good" });
    } catch {
      showToast(copy.copyFailed, { tone: "bad" });
    }
  };

  return (
    <HomeSection id="contact" title={copy.title} form="orbit" className="folio-contact" lead={<Doorway text={copy.callout} email={email} action={copy.writeAction} />}>
      <div className="folio-glass folio-contact-card folio-zoom">
        <div>
          <p>{copy.text}</p>
          {email && <a className="folio-contact-email" href={`mailto:${email}`}>{email}</a>}
          <div className="folio-actions">
            {email && (
              <button type="button" className={`ui-button folio-copy${copied ? " is-done" : ""}`} onClick={copyEmail}>
                {copy.copyAction}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.6 4.6L19 7.6" pathLength="1" /></svg>
              </button>
            )}
            {links.map((link) => <ExternalLink key={link.label} href={link.href}>{link.label}</ExternalLink>)}
          </div>
          <LocalClock place={copy.place.name} timeZone={copy.place.timeZone} />
        </div>
        <MessageAnimation />
      </div>
    </HomeSection>
  );
}
