import "../../styles/side-menu.css";
import { Suspense, lazy, startTransition, useContext, useEffect, useRef, useState } from "react";
import Icon from "@portfolio/ui/Icon";
import { afterNextPaint, animates, whenIdle } from "@portfolio/ui/motion";
import { useSlidingPill } from "@portfolio/ui/slidingPill";
import { SITE_LINKS } from "../../config/siteLinks";
import { PORTFOLIO } from "../../data/portfolio";
import photo from "../../assets/profile/guravaiah-kukka-small.webp?no-inline";
import { ExperienceContext } from "../../hooks/useAnimation";

const ProfilePopover = lazy(() => import("../ProfilePopover"));
const loadMenu = () => import("./SiteMenu");
const SiteMenu = lazy(loadMenu);

const NAME = PORTFOLIO.hero.name.join(" ");
// How far from the pointer an icon still grows, in pixels.
const REACH = 110;
const MENU_AFTER_MS = 5000;

// Icons grow as the pointer comes near, like a dock. The places are measured once per visit.
function useDock() {
  const places = useRef(null);
  return {
    onPointerMove(event) {
      if (event.pointerType !== "mouse" || !animates("hover")) return;
      places.current ||= [...event.currentTarget.children].map((node) => {
        const box = node.getBoundingClientRect();
        return { node, x: box.left + box.width / 2, y: box.top + box.height / 2 };
      });
      places.current.forEach(({ node, x, y }) => {
        const away = Math.hypot(event.clientX - x, event.clientY - y);
        node.style.setProperty("--near", Math.max(0, 1 - away / REACH).toFixed(2));
      });
    },
    onPointerLeave() {
      places.current?.forEach(({ node }) => node.style.removeProperty("--near"));
      places.current = null;
    },
  };
}

// "is-scrolled" once the page has moved; "is-tucked" while reading down on a phone (site-header.css).
function useScrollState() {
  const [state, setState] = useState("");
  useEffect(() => {
    let last = window.scrollY;
    let tucked = false;
    const onScroll = () => {
      const at = window.scrollY;
      if (at < 160) tucked = false;
      else if (Math.abs(at - last) > 6) tucked = at > last;
      last = at;
      setState(`${at > 18 ? " is-scrolled" : ""}${tucked ? " is-tucked" : ""}`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return state;
}

function useShortcuts(onNavigate) {
  const latest = useRef(onNavigate);
  useEffect(() => { latest.current = onNavigate; });
  useEffect(() => {
    const onKeyDown = (event) => {
      if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey || event.repeat) return;
      const link = SITE_LINKS.find(({ key }) => event.code === `Key${key}`);
      if (!link || event.target.closest?.("input, textarea, select, [contenteditable], dialog")) return;
      event.preventDefault();
      latest.current(null, link.href);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
}

// Every page has one <main id="main">. It takes the focus itself, so the address keeps no "#main".
function goToContent(event) {
  const main = document.querySelector("main");
  if (!main) return;
  event.preventDefault();
  main.tabIndex = -1;
  main.focus();
}

function ThemeSwitch({ mode, onChange, copy }) {
  // The switch moves on the next frame. The page follows after it, because repainting every colour takes a
  // slow phone a few hundred milliseconds.
  const [shown, setShown] = useState(mode);
  useEffect(() => setShown(mode), [mode]);
  const next = shown === "dark" ? "light" : "dark";
  const label = copy.switchTheme.replace("{theme}", copy.themeNames[next]);
  return (
    <button
      type="button"
      className="theme-toggle"
      data-mode={shown}
      aria-label={label}
      title={label}
      onClick={() => {
        setShown(next);
        afterNextPaint(() => startTransition(() => onChange(next)));
      }}
    >
      <Icon name="sun" size={18} />
      <Icon name="moon" size={18} />
    </button>
  );
}

// The menu of every page. On a desktop and a tablet it is a glass column at the side, or a bar on top when
// Settings says so (side-menu.css). On a phone the name stays on top and the four links move to the bottom,
// where a thumb reaches them.
export default function SiteHeader({ active = "", site, profile, collections, counts, mode, onMode, onNavigate }) {
  const { portrait } = useContext(ExperienceContext);
  const [profileOpen, setProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollState = useScrollState();
  const header = useRef(null);
  const profileButton = useRef(null);
  const track = useSlidingPill(active);
  const dock = useDock();
  useShortcuts(onNavigate);

  // Fetched ahead on a phone, so the first tap on the button does not wait for the connection. The first
  // seconds belong to the page itself, and a tap in them must not wait for this.
  useEffect(() => {
    if (!window.matchMedia?.("(max-width: 767.98px)").matches) return undefined;
    let cancel = () => {};
    const later = window.setTimeout(() => { cancel = whenIdle(loadMenu); }, MENU_AFTER_MS);
    return () => {
      window.clearTimeout(later);
      cancel();
    };
  }, []);

  const closeProfile = () => {
    setProfileOpen(false);
    profileButton.current?.focus();
  };

  useEffect(() => {
    if (!profileOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setProfileOpen(false);
      profileButton.current?.focus();
    };
    const onPointerDown = (event) => {
      if (!header.current?.contains(event.target)) setProfileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [profileOpen]);

  return (
    <header className={`site-header${profileOpen ? scrollState.replace(" is-tucked", "") : scrollState}`} ref={header}>
      <a className="skip-link ui-button is-primary" href="#main" onClick={goToContent}>Skip to content</a>
      <div className="site-bar">
        <div className="site-identity">
          <button
            type="button"
            className="brand-mark"
            ref={profileButton}
            aria-label="Open profile"
            aria-expanded={profileOpen}
            aria-controls={profileOpen ? "guravva-profile" : undefined}
            title="Open profile"
            onClick={() => setProfileOpen((open) => !open)}
          >
            {portrait === "off"
              ? <span aria-hidden="true">{site.navigation.profileInitial}</span>
              : <img src={photo} alt="" width="44" height="44" />}
          </button>
          <a className="site-name" href="/" aria-current={active === "home" ? "page" : undefined} onClick={(event) => onNavigate(event, "/")}>
            <span className="site-name-full">{NAME}</span>
            <Icon name="home" />
            <span className="site-tip">Home</span>
          </a>
        </div>

        <nav className="site-nav" aria-label="Main">
          <ul ref={track} {...dock}>
            {SITE_LINKS.map((link, index) => (
              <li key={link.id} style={{ "--item": index }}>
                <a
                  className="site-link"
                  href={link.href}
                  aria-current={active === link.id ? "page" : undefined}
                  data-chosen={active === link.id ? "true" : undefined}
                  aria-keyshortcuts={`Alt+Shift+${link.key}`}
                  onClick={(event) => onNavigate(event, link.href)}
                >
                  <Icon name={link.icon} />
                  <span className="site-tip"><span>{link.label}</span><kbd aria-hidden="true">Alt Shift {link.key}</kbd></span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-tools">
          <ThemeSwitch mode={mode} onChange={onMode} copy={site.navigation} />
          {profile.email && <a className="ui-button is-small site-contact" href={`mailto:${profile.email}`}><Icon name="mail" /><span className="site-tip">{site.navigation.contactLabel}</span></a>}
          <button type="button" className="ui-round site-menu-button" aria-haspopup="dialog" aria-label="Open menu" onPointerDown={loadMenu} onClick={() => setMenuOpen(true)}>
            <Icon name="menu" />
          </button>
        </div>

        {profileOpen && (
          <Suspense fallback={null}>
            <ProfilePopover onClose={closeProfile} copy={site.profile} counts={counts} defaultProfile={profile} />
          </Suspense>
        )}
      </div>
      {menuOpen && (
        <Suspense fallback={null}>
          <SiteMenu
            active={active}
            collections={collections}
            counts={counts}
            email={profile.email}
            contactLabel={site.navigation.contactLabel}
            onNavigate={onNavigate}
            onClose={() => setMenuOpen(false)}
          />
        </Suspense>
      )}
    </header>
  );
}
