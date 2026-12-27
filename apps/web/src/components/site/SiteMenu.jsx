import Dialog from "@portfolio/ui/Dialog";
import Icon from "@portfolio/ui/Icon";
import { SITE_LINKS } from "../../config/siteLinks";

// Every page of the site in one list, with a search and the three shelves under Projects. Beside the side menu
// it is a panel of glass, on a phone a sheet. Whatever is chosen closes it, because the page under it changes.
export default function SiteMenu({ active, collections, counts, email, contactLabel, onNavigate, onClose }) {
  const go = (href) => (event) => {
    event.currentTarget.closest("dialog").close();
    onNavigate(event, href);
  };
  const search = (event) => {
    const query = new FormData(event.currentTarget).get("q").trim();
    go(query ? `/projects?${new URLSearchParams({ q: query })}` : "/projects")(event);
  };
  const totals = { projects: counts.projects, certificates: counts.certificates };
  return (
    <Dialog title="Menu" className="site-menu" onClose={onClose}>
      <form className="site-menu-search" role="search" action="/projects" onSubmit={search}>
        <Icon name="search" />
        <input className="ui-field" type="search" name="q" aria-label="Search projects" placeholder="Search projects" autoComplete="off" enterKeyHint="search" />
      </form>
      <ul className="site-menu-list">
        {[{ id: "home", href: "/", label: "Home", icon: "home" }, ...SITE_LINKS].map((link) => (
          <li key={link.id}>
            <a href={link.href} aria-current={active === link.id ? "page" : undefined} onClick={go(link.href)}>
              <Icon name={link.icon} />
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
