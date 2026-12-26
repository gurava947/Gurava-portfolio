import { Suspense, lazy, useCallback, useState } from "react";
import Icon from "@portfolio/ui/Icon";
import { prefersReducedMotion } from "@portfolio/ui/motion";
import { SITE_LINKS } from "../../config/siteLinks";
import { externalProfileUrl, profileLinkLabel, readSavedProfile } from "../../utils/profile";
import CollectionCredits from "../ui/CollectionCredits";

const FooterContactWindows = lazy(() => import("../FooterContactWindows"));

// A field nobody filled in still holds its "[mobile number]" placeholder, which is never shown.
const isFilled = (value) => Boolean(value) && !/^\[.*\]$/.test(String(value).trim());

/* The ways to reach the person, from the same saved profile the profile card shows. */
function contactsOf(site) {
  const profile = readSavedProfile(site.profile?.defaultValues || {});
  const labels = site.profile?.labels || {};
  const { prefix, separator, suffix } = site.brand;
  const web = (id, label, value, icon) => ({
    id, label, icon, value: profileLinkLabel(value), href: externalProfileUrl(value || ""), actionLabel: `Open ${label}`, external: true,
  });
  return [
    { id: "email", label: labels.email, icon: "mail", value: profile.email, href: String(profile.email || "").includes("@") ? `mailto:${profile.email}` : "", actionLabel: "Send email" },
    { id: "mobile", label: labels.mobile, icon: "call", value: profile.mobile, href: isFilled(profile.mobile) ? `tel:${String(profile.mobile).replace(/[^\d+]/g, "")}` : "", actionLabel: "Call" },
    web("github", labels.github, profile.github, "code"),
    web("linkedin", labels.linkedin, profile.linkedin, "work"),
    ...(Array.isArray(profile.links) ? profile.links : []).map((link, index) => web(`profile-link-${index}`, link.label, link.url, "link")),
    { id: "portfolio", label: "Portfolio", icon: "language", value: `${prefix}${separator}${suffix}`, href: "/", actionLabel: "Visit portfolio", internal: true },
  ].filter(({ href, value }) => href && isFilled(value));
}

// The end of every page: who the work belongs to, where to go next and how to get in touch.
export default function SiteFooter({ site, onNavigate }) {
  const { footer: copy = {}, credits } = site.home || {};
  const [openIds, setOpenIds] = useState([]);
  const [minimizedIds, setMinimizedIds] = useState([]);
  const contacts = contactsOf(site);

  const open = useCallback((id) => {
    setOpenIds((ids) => [...ids.filter((openId) => openId !== id), id]);
    setMinimizedIds((ids) => ids.filter((minimizedId) => minimizedId !== id));
  }, []);
  const close = useCallback((id) => {
    setOpenIds((ids) => ids.filter((openId) => openId !== id));
    setMinimizedIds((ids) => ids.filter((minimizedId) => minimizedId !== id));
  }, []);
  const minimize = useCallback((id) => {
    setMinimizedIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }, []);

  return (
    <footer className="site-footer" id="credits">
      <div className="site-footer-panel">
        <div className="site-footer-main">
          <div className="site-footer-about">
            <p className="site-footer-brand">{site.brand.prefix}<span className="brand-dot">{site.brand.separator}</span>{site.brand.suffix}</p>
            <p>{copy.tagline}</p>
            <p>{copy.contactNote}</p>
          </div>
          <nav className="site-footer-links" aria-label="All pages">
            <ul>
              {[{ id: "home", href: "/", label: "Home" }, ...SITE_LINKS].map((link) => (
                <li key={link.id}>
                  <a href={link.href} onClick={(event) => onNavigate(event, link.href)}>{link.label}<Icon name="out" /></a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="site-footer-contacts">
            <h2>{copy.contactLabel}</h2>
            <ul>
              {contacts.map((contact) => (
                <li key={contact.id}>
                  <button type="button" className="ui-button is-small" data-footer-contact-id={contact.id} aria-haspopup="dialog" onClick={() => open(contact.id)}>
                    {contact.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {credits && (
          <div className="site-footer-credits">
            <header>
              <h2>{credits.title} {credits.titleAccent}</h2>
              <p>{credits.note}</p>
            </header>
            <CollectionCredits copy={credits} />
          </div>
        )}

        <div className="site-footer-end">
          <p>{copy.note}</p>
          <button type="button" className="ui-button is-small" onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })}>
            {copy.backToTop}
          </button>
        </div>
      </div>

      {openIds.length > 0 && (
        <Suspense fallback={null}>
          <FooterContactWindows
            items={contacts}
            openIds={openIds}
            minimizedIds={minimizedIds}
            onOpen={open}
            onClose={close}
            onMinimize={minimize}
            onNavigate={onNavigate}
          />
        </Suspense>
      )}
    </footer>
  );
}
