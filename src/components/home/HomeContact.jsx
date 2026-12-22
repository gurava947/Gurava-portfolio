import { useState } from "react";
import ExternalLink from "./ExternalLink";
import HomeSection from "./HomeSection";

export default function HomeContact({ copy, email, links }) {
  const [message, setMessage] = useState("");
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setMessage(copy.copied);
    } catch {
      setMessage(copy.copyFailed);
    }
  };
  return (
    <HomeSection id="contact" title={copy.title} className="folio-contact">
      <div className="folio-glass folio-contact-card folio-reveal">
        <p>{copy.text}</p>
        {email && <a className="folio-contact-email" href={`mailto:${email}`}>{email}</a>}
        <div className="folio-actions">
          {email && <button type="button" className="folio-button" onClick={copyEmail}>{copy.copyAction}</button>}
          {links.map((link) => <ExternalLink key={link.label} href={link.href}>{link.label}</ExternalLink>)}
        </div>
        <p className="folio-contact-message" role="status">{message}</p>
      </div>
    </HomeSection>
  );
}
