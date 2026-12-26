import Dialog from "@portfolio/ui/Dialog";
import Icon from "@portfolio/ui/Icon";
import { SITE_LINKS } from "../../config/siteLinks";

// Every page of the site in one list, with the three shelves under Projects. Opened from the header on a
// phone. A link closes the sheet by itself, because the page under it changes.
export default function SiteMenu({ active, collections, counts, email, contactLabel, onNavigate, onClose }) {
  const go = (href) => (event) => {
    event.currentTarget.closest("dialog").close();
    onNavigate(event, href);
  };
  const totals = { projects: counts.projects, certificates: counts.certificates };
  return (
    <Dialog title="Menu" className="site-menu" onClose={onClose}>
      <ul className="site-menu-list">
        {[{ id: "home", href: "/", label: "Home" }, ...SITE_LINKS].map((link) => (
          <li key={link.id}>
            <a href={link.href} aria-current={active === link.id ? "page" : undefined} onClick={go(link.href)}>
              {link.label}
              {totals[link.id] && <small>{totals[link.id]}</small>}
              <Icon name="out" />
            </a>
            {link.id === "projects" && (
              <ul className="site-menu-shelves">
                {collections.map((shelf) => (
                  <li key={shelf.id}>
                    <a href={`/projects?collection=${shelf.id}`} data-shelf={shelf.id} onClick={go(`/projects?collection=${shelf.id}`)}>
                      {shelf.label}
                      <small>{shelf.count}</small>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      {email && <a className="ui-button is-primary" href={`mailto:${email}`}><Icon name="mail" />{contactLabel}</a>}
    </Dialog>
  );
}
