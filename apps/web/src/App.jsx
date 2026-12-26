import { Suspense, lazy, startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import "@portfolio/ui/styles/theme.css";
import "./App.css";
import "@portfolio/ui/styles/material-symbols.css";
import "./styles/portfolio-effects.css";
import "./styles/project-lab.css";
import "./styles/unified.css";
import "./styles/home.css";
import "./styles/experience.css";
import "./styles/video-look.css";
import "./styles/card-layouts.css";
import "./styles/layout-patterns.css";
import "./styles/card-effects.css";
import "./styles/site-look.css";
import "./styles/text-treatments.css";
import "./styles/footer-credits.css";
import "./styles/site-nav.css";
import { useTheme } from "./hooks/useTheme";
import { useResumeLayout } from "./hooks/useResumeLayout";
import { useCatalog } from "./hooks/useCatalog";
import { useProjectDetail } from "./hooks/useProjectDetail";
import { attachImageFallbacks } from "./utils/imageFallback";
import { LoadSpinner } from "@portfolio/ui/LoadSpinner";
import ProjectCard from "./components/ProjectCard";
import GlassFolderCard from "./components/ui/GlassFolderCard";
import CollectionCredits from "./components/ui/CollectionCredits";
import LibraryMap from "./components/home/LibraryMap";
import NameGame from "./components/home/NameGame";
import Backdrop from "./components/motion/Backdrop";
import ProjectLights from "./components/motion/ProjectLights";
import SiteStage from "./components/motion/SiteStage";
import ToastHost from "@portfolio/ui/ToastHost";
import { ExperienceContext } from "./hooks/useAnimation";
import { isAnimationOn } from "./config/experience";
import { describePage } from "./config/pages";
import FeatureRail from "./components/FeatureRail";
import HomeAbout from "./components/home/HomeAbout";
import HomeAchievements from "./components/home/HomeAchievements";
import HomeContact from "./components/home/HomeContact";
import HomeHero from "./components/home/HomeHero";
import HomeLayers from "./components/home/HomeLayers";
import HomeProjects from "./components/home/HomeProjects";
import HomeSkills from "./components/home/HomeSkills";
import HomeTimeline from "./components/home/HomeTimeline";
import { PORTFOLIO } from "./data/portfolio";
import { playgroundThemeDrivesSite } from "./config/themeSync";
import { afterNextPaint, prefersReducedMotion } from "@portfolio/ui/motion";
import { nameSharedTitle } from "./utils/sharedTitle";
import { CARD_LAYOUTS } from "./utils/cardStyle";
import { externalProfileUrl, profileLinkLabel, readSavedProfile } from "./utils/profile";

// Route bodies are split so the home page does not ship catalog, detail or certificate code.
const ProjectDetail = lazy(() => import("./components/ProjectDetail"));
const ProjectsCatalog = lazy(() => import("./components/ProjectsCatalog"));
const CertificatesIndex = lazy(() => import("./components/CertificatesIndex"));
const CertificateShowcase = lazy(() => import("./components/CertificateShowcase"));
const ResumePage = lazy(() => import("./components/ResumePage"));
const ExperienceStudio = lazy(() => import("./components/design/ExperienceStudio"));
const DesignDock = lazy(() => import("./components/design/DesignDock"));
const CardStudio = lazy(() => import("./components/CardStudio"));
const HomeCertificates = lazy(() => import("./components/home/HomeCertificates"));
const FooterContactWindows = lazy(() => import("./components/FooterContactWindows"));
const ProfilePopover = lazy(() => import("./components/ProfilePopover"));

function RouteFallback({ loader }) {
  return (
    <div className="lab-route-fallback" aria-busy="true">
      <LoadSpinner settings={loader} label="Loading page" size="lg" />
    </div>
  );
}

function NavIcon({ name, className = "nav-control-icon" }) {
  const iconProps = {
    "aria-hidden": true,
    className,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: 1.7,
    viewBox: "0 0 24 24",
  };

  if (name === "sun") {
    return <svg {...iconProps}><circle cx="12" cy="12" r="4.2" /><path d="M12 2.4v2.2m0 14.8v2.2M2.4 12h2.2m14.8 0h2.2M5.2 5.2l1.6 1.6m10.4 10.4 1.6 1.6M5.2 18.8l1.6-1.6m10.4-10.4 1.6-1.6" /></svg>;
  }
  if (name === "moon") {
    return <svg {...iconProps}><path d="M20.6 14.4A8.6 8.6 0 0 1 9.6 3.4a8.7 8.7 0 1 0 11 11Z" /><path d="M16.2 4.4 17 6.4l2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" /></svg>;
  }
  if (name === "certificate") {
    return <svg {...iconProps}><circle cx="12" cy="9" r="5.2" /><path d="m9.1 13.7-1.4 6.1 4.3-2.5 4.3 2.5-1.4-6.1" /><path d="m12 6.6.8 1.5 1.7.3-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.3.8-1.5Z" /></svg>;
  }
  if (name === "projects") {
    return <svg {...iconProps}><rect x="3.4" y="3.4" width="7.2" height="7.2" rx="2" /><rect x="13.4" y="3.4" width="7.2" height="7.2" rx="2" /><rect x="3.4" y="13.4" width="7.2" height="7.2" rx="2" /><rect x="13.4" y="13.4" width="7.2" height="7.2" rx="2" /></svg>;
  }
  if (name === "resume") {
    return <svg {...iconProps}><path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z" /><path d="M14 3.8v4h4M9 12h6m-6 3.5h6" /></svg>;
  }
  if (name === "settings") {
    return <svg {...iconProps}><path d="M4 6h10m4 0h2M4 12h3m4 0h9M4 18h8m4 0h4" /><circle cx="16" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="14" cy="18" r="2" /></svg>;
  }
  if (name === "mail") {
    return <svg {...iconProps}><rect x="3" y="5.2" width="18" height="13.6" rx="2.6" /><path d="m3.6 7.2 7.3 5.3a2 2 0 0 0 2.2 0l7.3-5.3" /></svg>;
  }
  return <svg {...iconProps}><path d="M7 17 17 7M8.6 7H17v8.4" /></svg>;
}

function SiteFooter({ site, onNavigate }) {
  const home = site.home || {};
  const copy = home.footer || {};
  const credits = home.credits;
  const [openContactIds, setOpenContactIds] = useState([]);
  const [minimizedContactIds, setMinimizedContactIds] = useState([]);
  // The footer carries the same contact details the profile card shows, read from the same saved
  // profile so the two never disagree. It is a lookup on render, not a second copy to keep in sync.
  const profile = readSavedProfile(site.profile?.defaultValues || {});
  const labels = site.profile?.labels || {};
  const openContact = useCallback((id) => {
    setOpenContactIds((ids) => [...ids.filter((openId) => openId !== id), id]);
    setMinimizedContactIds((ids) => ids.filter((minimizedId) => minimizedId !== id));
  }, []);
  const closeContact = useCallback((id) => {
    setOpenContactIds((ids) => ids.filter((openId) => openId !== id));
    setMinimizedContactIds((ids) => ids.filter((minimizedId) => minimizedId !== id));
  }, []);
  const minimizeContact = useCallback((id) => {
    setMinimizedContactIds((ids) => ids.includes(id) ? ids : [...ids, id]);
  }, []);
  // An unfilled profile field still holds its "[mobile number]" style placeholder — never show that.
  const isFilled = (value) => Boolean(value) && !/^\[.*\]$/.test(String(value).trim());
  const phoneHref = profile.mobile ? `tel:${String(profile.mobile).replace(/[^\d+]/g, "")}` : "";
  const emailHref = String(profile.email || "").includes("@") ? `mailto:${profile.email}` : "";
  const contactRows = [
    { field: "email", value: profile.email, href: emailHref, icon: "mail", actionLabel: "Send email" },
    { field: "mobile", value: profile.mobile, href: phoneHref, icon: "call", actionLabel: "Call" },
  ].filter((row) => isFilled(row.value) && row.href);
  const followRows = [
    { field: "github", value: profile.github, href: externalProfileUrl(profile.github), icon: "code" },
    { field: "linkedin", value: profile.linkedin, href: externalProfileUrl(profile.linkedin), icon: "work" },
  ]
    .filter((row) => row.href)
    .map((row) => ({ ...row, actionLabel: `Open ${labels[row.field] || row.field} profile`, external: true }));
  // Only links that resolve to a real http(s) URL are listed; an empty href would render a link
  // back to this page.
  const extraLinks = (Array.isArray(profile.links) ? profile.links : [])
    .map((link, index) => ({
      ...link,
      id: `profile-link-${index}`,
      icon: "link",
      actionLabel: `Open ${link.label}`,
      external: true,
      href: externalProfileUrl(link.url),
    }))
    .filter((link) => link.href);
  const contactWindowItems = [
    ...contactRows.map((row) => ({
      ...row,
      id: row.field,
      label: labels[row.field] || row.field,
      external: false,
    })),
    ...followRows.map((row) => ({
      ...row,
      id: row.field,
      label: labels[row.field] || row.field,
    })),
    ...extraLinks.map((link) => ({
      ...link,
      label: link.label,
      value: profileLinkLabel(link.url),
    })),
    {
      id: "portfolio",
      label: "Portfolio",
      value: `${site.brand.prefix}${site.brand.separator}${site.brand.suffix}`,
      href: "/",
      icon: "language",
      actionLabel: "Visit portfolio",
      internal: true,
      external: false,
    },
  ];
  const scrollToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  // The program, the mentor and the maker credit live here rather than in their own home
  // section, so the page ends on who the work belongs to — and every page that carries this
  // footer carries the credit, not just the home shelf.
  return (
    <footer className={`portfolio-footer${credits ? " has-credits" : ""}`} id="credits">
      {credits && (
        <div className="container footer-credits">
          <header className="footer-credits-head">
            <div>
              <p className="eyebrow">{credits.eyebrow}</p>
              <h2 className="section-title footer-credits-title">
                {credits.title} <em className="home-credits-accent">{credits.titleAccent}</em>
              </h2>
            </div>
            <p className="section-note">{credits.note}</p>
          </header>
          <CollectionCredits copy={credits} />
        </div>
      )}
      {(copy.tagline || contactRows.length > 0 || followRows.length > 0 || extraLinks.length > 0) && (
        <div className="container footer-contact">
          <div className="footer-contact-brand">
            <button className="footer-brand footer-brand-lg footer-contact-trigger" type="button" data-footer-contact-id="portfolio" onClick={() => openContact("portfolio")}>
              {site.brand.prefix}<span className="brand-dot">{site.brand.separator}</span>{site.brand.suffix}
            </button>
            {copy.tagline && <p className="footer-tagline">{copy.tagline}</p>}
            {copy.contactNote && <p className="footer-contact-note">{copy.contactNote}</p>}
          </div>
          {contactRows.length > 0 && (
            <nav className="footer-contact-column" aria-label={copy.contactLabel || "Contact"}>
              <p className="footer-contact-label">{copy.contactLabel}</p>
              <ul className="footer-contact-list">
                {contactRows.map((row) => (
                  <li key={row.field}>
                    <span className="footer-contact-key">{labels[row.field] || row.field}</span>
                    <button className="footer-contact-value footer-contact-trigger" type="button" data-footer-contact-id={row.field} onClick={() => openContact(row.field)}>
                      {row.value}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {(followRows.length > 0 || extraLinks.length > 0) && (
            <nav className="footer-contact-column" aria-label={copy.followLabel || "Profiles"}>
              <p className="footer-contact-label">{copy.followLabel}</p>
              <ul className="footer-contact-list">
                {followRows.map((row) => (
                  <li key={row.field}>
                    <span className="footer-contact-key">{labels[row.field] || row.field}</span>
                    <button className="footer-contact-value footer-contact-trigger" type="button" data-footer-contact-id={row.field} onClick={() => openContact(row.field)} title={row.href}>
                      {profileLinkLabel(row.value)}
                    </button>
                  </li>
                ))}
                {extraLinks.map((link, index) => (
                  <li key={link.id || `${link.label}-${index}`}>
                    <span className="footer-contact-key">{link.label}</span>
                    <button className="footer-contact-value footer-contact-trigger" type="button" data-footer-contact-id={link.id} onClick={() => openContact(link.id)} title={link.url}>
                      {profileLinkLabel(link.url)}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      )}
      <div className="container site-footer-inner">
        {!copy.tagline && (
          <button className="footer-brand footer-contact-trigger" type="button" data-footer-contact-id="portfolio" onClick={() => openContact("portfolio")}>
            {site.brand.prefix}<span className="brand-dot">{site.brand.separator}</span>{site.brand.suffix}
          </button>
        )}
        <p className="site-footer-note">{copy.note}</p>
        <a className="back-to-top" href="/settings" onClick={(event) => onNavigate(event, "/settings")}>Design settings</a>
        <button type="button" className="back-to-top" onClick={scrollToTop}>{copy.backToTop}</button>
      </div>
      {openContactIds.length > 0 && (
        <Suspense fallback={null}>
          <FooterContactWindows
            items={contactWindowItems}
            openIds={openContactIds}
            minimizedIds={minimizedContactIds}
            onOpen={openContact}
            onClose={closeContact}
            onMinimize={minimizeContact}
            onNavigate={onNavigate}
          />
        </Suspense>
      )}
    </footer>
  );
}

function SiteNav({
  activeNav = "",
  isDetail = false,
  onNavigate,
  themeMode,
  onCycleTheme,
  site,
  profile,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [tucked, setTucked] = useState(false);
  const navRef = useRef(null);
  const profileTriggerRef = useRef(null);
  const copy = site.navigation;
  const profileCopy = site.profile;
  // The switch moves on the next frame. The page follows in a transition, because repainting every
  // colour takes a slow phone a few hundred milliseconds.
  const [switchMode, setSwitchMode] = useState(themeMode);
  useEffect(() => setSwitchMode(themeMode), [themeMode]);
  const nextTheme = switchMode === "dark" ? "light" : "dark";
  const switchTheme = () => {
    setSwitchMode(nextTheme);
    startTransition(() => onCycleTheme(nextTheme));
  };
  const home = (event) => onNavigate(event, "/");
  const certificatesHref = "/certificates";
  const projectsHref = "/projects";
  const resumeHref = "/resume";
  const settingsHref = "/settings";
  const closeProfile = () => {
    setProfileOpen(false);
    profileTriggerRef.current?.focus();
  };

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const at = window.scrollY;
      setScrolled(at > 18);
      // On a phone the first row slides away on the way down and is back on the way up (site-nav.css).
      if (at < 160) setTucked(false);
      else if (Math.abs(at - last) > 6) setTucked(at > last);
      last = at;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!profileOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key !== "Escape" || document.querySelector("[data-card-preview-dialog]")) return;
      if (document.documentElement.hasAttribute("data-studio-select-open")) return;
      setProfileOpen(false);
      profileTriggerRef.current?.focus();
    };
    const closeOnOutsideClick = (event) => {
      if (document.querySelector("[data-card-preview-dialog]")) return;
      if (event.target?.closest?.("[data-studio-select-menu]")) return;
      if (navRef.current && !navRef.current.contains(event.target)) setProfileOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [profileOpen]);

  return (
    <nav className={`navbar portfolio-nav${activeNav === "certificates" ? "" : " is-matched"}${scrolled ? " is-scrolled" : ""}${tucked && !profileOpen ? " is-tucked" : ""}`} aria-label="Primary">
      <div className="container portfolio-nav-inner" ref={navRef}>
        <div className="portfolio-brand">
          <button
            className="brand-mark"
            ref={profileTriggerRef}
            type="button"
            aria-label="Open profile"
            aria-expanded={profileOpen}
            aria-controls={profileOpen ? "guravva-profile" : undefined}
            title="Open profile"
            onClick={() => setProfileOpen((open) => !open)}
          >
            <span aria-hidden="true">{copy.profileInitial}</span>
          </button>
          <a className="portfolio-brand-link" href="/" onClick={home}>{site.brand.prefix}<span className="brand-dot">{site.brand.separator}</span>{site.brand.suffix}</a>
          {profileOpen && (
            <Suspense fallback={null}>
              <ProfilePopover onClose={closeProfile} copy={profileCopy} defaultProfile={profile} />
            </Suspense>
          )}
        </div>
        <div className="nav-controls">
          <div className="navbar-text-controls">
            <a
              className={`nav-link portfolio-nav-link navbar-text-control${activeNav === "certificates" ? " is-active" : ""}`}
              href={certificatesHref}
              onClick={(event) => onNavigate(event, certificatesHref)}
              title={copy.certificateTitle}
              aria-label={copy.certificateAria}
              aria-current={activeNav === "certificates" ? "page" : undefined}
            >
              <span className="portfolio-nav-link-icon" aria-hidden="true"><NavIcon name="certificate" /></span>
              <span className="portfolio-nav-link-label">{copy.certificateLabel}</span>
            </a>
            <a
              className={`nav-link portfolio-nav-link navbar-text-control${activeNav === "projects" ? " is-active" : ""}`}
              href={projectsHref}
              onClick={(event) => onNavigate(event, projectsHref)}
              aria-label={`Projects — ${copy.projectsAria}`}
              title={copy.projectsAria}
              aria-current={activeNav === "projects" ? "page" : undefined}
            >
              <span className="portfolio-nav-link-icon" aria-hidden="true"><NavIcon name="projects" /></span>
              <span className="portfolio-nav-link-label">{copy.projectsLabel}</span>
            </a>
            <a
              className={`nav-link portfolio-nav-link navbar-text-control${activeNav === "resume" ? " is-active" : ""}`}
              href={resumeHref}
              onClick={(event) => onNavigate(event, resumeHref)}
              aria-label="Resume"
              title="Resume"
              aria-current={activeNav === "resume" ? "page" : undefined}
            >
              <span className="portfolio-nav-link-icon" aria-hidden="true"><NavIcon name="resume" /></span>
              <span className="portfolio-nav-link-label">Resume</span>
            </a>
            <a
              className={`nav-link portfolio-nav-link navbar-text-control${activeNav === "settings" ? " is-active" : ""}`}
              href={settingsHref}
              onClick={(event) => onNavigate(event, settingsHref)}
              aria-label="Settings"
              title="Settings"
              aria-current={activeNav === "settings" ? "page" : undefined}
            >
              <span className="portfolio-nav-link-icon" aria-hidden="true"><NavIcon name="settings" /></span>
              <span className="portfolio-nav-link-label">Settings</span>
            </a>
          </div>
          {!isDetail && profile.email && (
            <a className="btn btn-dark rounded-pill nav-contact" href={`mailto:${profile.email}`} aria-label={copy.contactLabel} title={copy.contactLabel}>
              <span className="nav-contact-label">{copy.contactLabel}</span>
              <span className="nav-contact-icon" aria-hidden="true">
                <span className="nav-contact-icon-arrow"><NavIcon name="arrow" /></span>
                <span className="nav-contact-icon-mail"><NavIcon name="mail" /></span>
              </span>
            </a>
          )}
          <button
            type="button"
            className="theme-toggle btn theme-toggle-icon"
            onClick={switchTheme}
            aria-label={copy.switchTheme.replace("{theme}", copy.themeNames[nextTheme])}
            aria-pressed={switchMode === "dark"}
            title={copy.switchTheme.replace("{theme}", copy.themeNames[nextTheme])}
          >
            <span className="theme-toggle-track" aria-hidden="true">
              <span className="theme-toggle-glyph theme-toggle-glyph-sun"><NavIcon name="sun" /></span>
              <span className="theme-toggle-glyph theme-toggle-glyph-moon"><NavIcon name="moon" /></span>
              <span className="theme-toggle-thumb" />
            </span>
            <span className="visually-hidden">{copy.modeLabels[switchMode]}</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

const HOME_COLLECTION_ORDER = ["python", "responsive", "static"];

function PortfolioHome({
  catalog,
  site,
  profile,
  onNavigate,
  themeMode,
  onCycleTheme,
  settings,
}) {
  const copy = site.home;
  const collections = useMemo(
    () => HOME_COLLECTION_ORDER
      .map((id) => catalog.collections.find((collection) => collection.id === id))
      .filter(Boolean),
    [catalog.collections],
  );
  const projectsByCollection = useMemo(() => {
    const sorted = [...catalog.projects].sort((left, right) => left.sortOrder - right.sortOrder);
    return HOME_COLLECTION_ORDER.reduce((groups, id) => {
      groups[id] = sorted.filter((project) => project.collection === id);
      return groups;
    }, {});
  }, [catalog.projects]);
  const featured = useMemo(() => [
    ...(projectsByCollection.python || []).slice(0, 1),
    ...(projectsByCollection.responsive || []).slice(0, 4),
    ...(projectsByCollection.static || []).slice(0, 4),
  ], [projectsByCollection]);
  const featuredLayout = CARD_LAYOUTS.includes(settings.cardUI?.cardLayout) && settings.cardUI.cardLayout !== "rail"
    ? settings.cardUI.cardLayout
    : "grid";
  const featuredGridClass = ["depth"].includes(featuredLayout)
    ? ` is-card-rail is-card-${featuredLayout}`
    : featuredLayout !== "grid"
      ? ` is-card-${featuredLayout}`
      : "";
  const certificates = catalog.certificates || [];
  const githubUrl = externalProfileUrl(profile.github);
  const profileLinks = [
    { label: site.profile.labels.github, href: githubUrl },
    { label: site.profile.labels.linkedin, href: externalProfileUrl(profile.linkedin) },
  ].filter((link) => link.href);
  const navigate = (event, destination) => onNavigate(event, destination);
  const heroCounts = {
    builds: catalog.counts.projects,
    live: PORTFOLIO.projects.filter((project) => project.live).length,
    certificates: certificates.length,
  };

  return (
    <div className={`portfolio-home theme-${themeMode === "dark" ? "dark" : "light"}`} id="top">
      <SiteNav
        site={site}
        profile={profile}
        onNavigate={navigate}
        themeMode={themeMode}
        onCycleTheme={onCycleTheme}
      />
      <main>
        <HomeHero
          copy={PORTFOLIO.hero}
          stack={PORTFOLIO.stack}
          projects={PORTFOLIO.projects}
          links={profileLinks}
          counts={heroCounts}
          layout={settings.layout.homeHero}
          shelves={{ copy: copy.hero, collections, counts: catalog.counts }}
          onNavigate={navigate}
        />
        <HomeLayers copy={PORTFOLIO} />
        <HomeAbout copy={PORTFOLIO.about} />
        <HomeProjects copy={PORTFOLIO} githubUrl={githubUrl} />
        <HomeSkills copy={PORTFOLIO} />
        <HomeTimeline title={PORTFOLIO.timelineTitle} items={PORTFOLIO.timeline} />
        {settings.experience.results === "cards" ? (
          <Suspense fallback={null}>
            <HomeCertificates copy={copy.certificates} cardCopy={site.certificatesPage} certificates={certificates} fx={settings.effects} onNavigate={navigate} />
          </Suspense>
        ) : (
          <HomeAchievements copy={PORTFOLIO} certificates={certificates} onNavigate={navigate} />
        )}

        <section className="home-collections-section" id="collections" data-three3d-surface="projects">
          <div className="container">
            <header className="home-section-heading">
              <div>
                <p className="eyebrow">{copy.collections.eyebrow}</p>
                <h2 className="section-title">{copy.collections.title}</h2>
                <p className="home-section-meta">
                  <strong>{String(catalog.counts.projects).padStart(3, "0")}</strong>
                  {copy.collections.totalLabel?.replace("{count}", catalog.counts.projects) || `${catalog.counts.projects} builds across three shelves`}
                </p>
              </div>
              <p className="section-note">{copy.collections.note}</p>
            </header>
            <LibraryMap copy={PORTFOLIO.library} collections={collections} onNavigate={navigate} />
            <div className="home-collection-grid" data-layout-pattern={settings.layout.homeCollections}>
              {collections.map((collection, index) => (
                <GlassFolderCard
                  key={collection.id}
                  collection={collection}
                  projects={projectsByCollection[collection.id] || []}
                  index={index}
                  copy={copy.collections}
                  onNavigate={navigate}
                  motion={settings.motion}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="home-featured-section" id="featured" data-three3d-surface="projects">
          <div className="container">
            <header className="home-section-heading">
              <div>
                <p className="eyebrow">{copy.projects.eyebrow.replace("{count}", String(featured.length).padStart(2, "0"))}</p>
                <h2 className="section-title">{copy.projects.title}</h2>
              </div>
              <p className="section-note">{copy.projects.note}</p>
            </header>
            {settings.look.featured === "grid" ? (
              <div className={`lab-project-grid lab-home-grid${featuredGridClass}`}>
                {featured.map((project) => <ProjectCard key={project.id} project={project} onNavigate={navigate} cardUI={settings.cardUI} fx={settings.effects} />)}
              </div>
            ) : (
              <FeatureRail
                projects={featured}
                onNavigate={navigate}
                rail={settings.featureRail}
                cardUI={settings.cardUI}
                fx={settings.effects}
                eyebrow={copy.projects.title}
                art={settings.look.featured === "poster" ? "cover" : "contain"}
              />
            )}
            <div className="home-featured-action">
              <a className="lab-button lab-button-secondary" href="/projects" onClick={(event) => navigate(event, "/projects")}>
                {copy.projects.action.replace("{count}", String(catalog.counts.projects))} <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>

        {settings.experience.game === "on" && <NameGame copy={PORTFOLIO.game} names={PORTFOLIO.hero.name} projects={catalog.projects} />}
        <HomeContact copy={PORTFOLIO.contact} email={profile.email} links={profileLinks} />

        {/* The program / mentor / maker credit moved into <SiteFooter>, which every page renders. */}
      </main>
      <SiteFooter site={site} onNavigate={navigate} />
    </div>
  );
}

function decodeRouteSegment(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function AppGate({ error, onRetry, loader }) {
  return (
    <main className="portfolio-data-state" role={error ? "alert" : undefined} aria-busy={error ? undefined : "true"}>
      <div className={`app-gate${error ? " is-error" : ""}`}>
        {error
          ? <span className="app-gate-mark is-error" aria-hidden="true">!</span>
          : <LoadSpinner settings={loader} label="Loading the project catalog" size="lg" />}
        {error && <p>{error}</p>}
        {error && <button type="button" className="lab-button lab-button-primary" onClick={onRetry}>Retry</button>}
      </div>
    </main>
  );
}

function MissingPage({
  site,
  title,
  description,
  backHref = "/projects",
  backLabel = site.detail.backToCatalog,
  primaryHref = "/projects",
  primaryLabel = "Browse all projects",
  secondaryHref = "/",
  secondaryLabel = "Go home",
  lights = true,
  onNavigate,
}) {
  return (
    <main className="lab-main">
      <section className="lab-hero">
        <div className="lab-workspace-wide">
          <a className="lab-back-link" href={backHref} onClick={(event) => onNavigate(event, backHref)}>
            <span aria-hidden="true">←</span> {backLabel}
          </a>
          {lights && <span className="lights-number is-large" data-lights="count" data-lights-text="404" aria-hidden="true" />}
          <p className="lab-eyebrow">404</p>
          <h1>{title}</h1>
          <p className="lab-hero-summary">{description}</p>
          <div className="lab-hero-actions">
            <a className="lab-button lab-button-primary" href={primaryHref} onClick={(event) => onNavigate(event, primaryHref)}>{primaryLabel}</a>
            <a className="lab-button lab-button-secondary" href={secondaryHref} onClick={(event) => onNavigate(event, secondaryHref)}>{secondaryLabel}</a>
          </div>
        </div>
      </section>
    </main>
  );
}

function App() {
  const { catalog, error, isLoading, isStale, retry } = useCatalog();
  const {
    settings,
    updateSettings,
    updateCardUISettings,
    updateLoaderSettings,
    updateLayoutSettings,
    updateCardEffectsSettings,
    updateShelfMotionSettings,
    updateShelf3dSettings,
    updateFeatureRailSettings,
    updateThree3dSettings,
    updateSiteLookSettings,
    updatePlaygroundThemeSettings,
    updateExperienceSettings,
    applyDesign,
    resetDesign,
  } = useTheme();
  const running = useMemo(
    () => (settings.reducedMotion ? { ...settings.experience, motion: "off" } : settings.experience),
    [settings.experience, settings.reducedMotion],
  );
  const [route, setRoute] = useState(() => `${window.location.pathname}${window.location.search}`);
  const leavingRef = useRef(false);
  const pendingScrollRestoreRef = useRef(null);
  const resume = useResumeLayout();

  const pathname = route.split(/[?#]/, 1)[0];
  const normalizedPath = pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";
  const routeSearch = route.slice(pathname.length);
  const historyPreviousRoute = window.history.state?.appRoutePreviousPath;
  const previousAppRoute = typeof historyPreviousRoute === "string"
    && historyPreviousRoute.startsWith("/")
    && !historyPreviousRoute.startsWith("//")
    ? historyPreviousRoute
    : "";
  const previousAppPath = previousAppRoute.split(/[?#]/, 1)[0];
  const projectMatch = normalizedPath.match(/^\/projects\/([^/]+)(?:\/(?:playground|preview))?$/);
  const certificateMatch = normalizedPath.match(/^\/certificates\/([^/]+)$/);
  const projectId = projectMatch ? decodeRouteSegment(projectMatch[1]) : "";
  const certificateSlug = certificateMatch ? decodeRouteSegment(certificateMatch[1]) : "";
  const projects = catalog?.projects || [];
  const projectSummary = projectId ? projects.find((project) => project.id === projectId) || null : null;
  const certificate = certificateSlug ? (catalog?.certificates || []).find((item) => item.slug === certificateSlug) || null : null;
  const { detail, error: detailError, isLoading: detailLoading, retry: retryDetail } = useProjectDetail(projectSummary?.id || null);
  const isHome = normalizedPath === "/";
  const isCatalog = normalizedPath === "/projects";
  const isCertificates = normalizedPath === "/certificates";
  const isResume = normalizedPath === "/resume";
  const isSettings = normalizedPath === "/settings";
  const isProjectRoute = Boolean(projectMatch);
  const isCertificateRoute = Boolean(certificateMatch);
  const site = catalog?.site;
  const defaultProfile = site?.profile?.defaultValues || {};
  /* The whole catalogue is sorted once per data load, not once per render: these lists feed the
     memoised studio panels, and a fresh array identity makes every panel re-render as though the
     settings changed. It is also the difference between a settings commit costing milliseconds or
     seconds once the catalogue grows past a few thousand projects. */
  // A new object each time, so asking for the same section twice scrolls to it twice.
  const [wantedSection, setWantedSection] = useState(null);
  const sortedProjects = useMemo(
    () => [...projects].sort((left, right) => left.sortOrder - right.sortOrder),
    [projects],
  );
  const cardPreviewProject = useMemo(
    () => projects.find((project) => project.thumbnail || project.image) || projects[0] || null,
    [projects],
  );
  const cardPreviewProjects = useMemo(
    () => sortedProjects.filter((project) => project.thumbnail || project.image).slice(0, 6),
    [sortedProjects],
  );
  const three3dPalette = useMemo(() => ({
    primary: settings.primary,
    secondary: settings.secondary,
    accent: settings.accent,
    mode: settings.mode,
  }), [settings.primary, settings.secondary, settings.accent, settings.mode]);

  useEffect(() => {
    const handlePopState = (event) => {
      const nextRoute = `${window.location.pathname}${window.location.search}`;
      pendingScrollRestoreRef.current = { route: nextRoute, scrollY: Number(event.state?.appScrollY) || 0 };
      setRoute(nextRoute);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const pendingRestore = pendingScrollRestoreRef.current;
    const scrollY = pendingRestore?.route === route ? pendingRestore.scrollY : 0;
    pendingScrollRestoreRef.current = null;
    window.scrollTo(0, scrollY);
  }, [route]);

  useEffect(() => {
    if (!site?.imageFallback) return undefined;
    return attachImageFallbacks(site.imageFallback);
  }, [site?.imageFallback]);

  useEffect(() => {
    const { title } = describePage(normalizedPath, { certificate, project: projectSummary });
    document.title = title;
  }, [normalizedPath, certificate, projectSummary]);

  const goBackTo = (event, fallback) => {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    const previousRoute = window.history.state?.appRoutePreviousPath;
    const currentRoute = `${window.location.pathname}${window.location.search}`;
    if (event && typeof previousRoute === "string" && previousRoute.startsWith("/") && previousRoute !== currentRoute) {
      event.preventDefault();
      window.history.back();
      return;
    }
    navigate(event, fallback);
  };

  const navigate = (event, destination) => {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    if (event) event.preventDefault();
    let destinationUrl;
    try {
      destinationUrl = new URL(destination, window.location.href);
    } catch {
      return;
    }
    if (destinationUrl.origin !== window.location.origin) return;
    const currentRoute = `${window.location.pathname}${window.location.search}`;
    const nextRoute = `${destinationUrl.pathname}${destinationUrl.search}`;
    if (`${currentRoute}${window.location.hash}` !== `${nextRoute}${destinationUrl.hash}`) {
      const updateRoute = () => {
        flushSync(() => {
          const currentState = window.history.state && typeof window.history.state === "object" ? window.history.state : {};
          window.history.replaceState({ ...currentState, appRoute: true, appScrollY: window.scrollY }, "", window.location.href);
          window.history.pushState({ appRoute: true, appRoutePreviousPath: currentRoute, appScrollY: 0 }, "", destinationUrl.href);
          pendingScrollRestoreRef.current = null;
          setRoute(nextRoute);
        });
      };
      const pageOn = isAnimationOn(running, "page");
      const sharedOn = isAnimationOn(running, "shared");
      if (!document.startViewTransition || (!pageOn && !sharedOn) || prefersReducedMotion()) {
        updateRoute();
        return;
      }
      // The press is painted first. Changing the page costs more, so it starts right after that frame.
      if (leavingRef.current) return;
      leavingRef.current = true;
      const shared = sharedOn ? nameSharedTitle(event?.currentTarget, destinationUrl.pathname) : null;
      afterNextPaint(() => {
        leavingRef.current = false;
        const transition = document.startViewTransition(async () => {
          updateRoute();
          await shared?.arrive();
        });
        transition?.finished?.finally(() => shared?.clear());
      });
    }
  };

  if (!catalog || !site) {
    return <AppGate error={catalog ? "" : error} onRetry={retry} loader={settings.loader} />;
  }

  const projectIndex = projectSummary ? sortedProjects.findIndex((project) => project.id === projectSummary.id) : -1;
  const previousProject = projectIndex > 0 ? sortedProjects[projectIndex - 1] : null;
  const nextProject = projectIndex >= 0 && projectIndex < sortedProjects.length - 1 ? sortedProjects[projectIndex + 1] : null;
  // The detail page shelf stays useful even for a small collection by back-filling with
  // neighbouring builds once the same-shelf ones run out.
  const sameShelf = projectIndex >= 0
    ? sortedProjects.filter((item) => item.id !== projectSummary.id && item.collection === projectSummary.collection)
    : [];
  const relatedProjects = projectIndex >= 0
    ? [
      ...sameShelf,
      ...sortedProjects.filter((item) => item.id !== projectSummary.id && item.collection !== projectSummary.collection),
    ].slice(0, 10)
    : [];
  const nextTheme = settings.mode === "dark" ? "light" : "dark";
  const navProps = {
    site,
    profile: defaultProfile,
    onNavigate: navigate,
    themeMode: settings.mode,
    onCycleTheme: (mode) => updateSettings({ mode }),
  };
  const designProps = {
    settings,
    onExperience: updateExperienceSettings,
    onThree3d: updateThree3dSettings,
    onLook: updateSiteLookSettings,
    onSettings: updateSettings,
    onApply: applyDesign,
    onReset: resetDesign,
  };
  const pageClass = `project-detail-page lab-page theme-${settings.mode === "dark" ? "dark" : "light"}`;
  const viewError = error ? (
    <div className="portfolio-data-warning" role="status" data-stale={String(isStale)}>
      <span>{error}</span>
      <button type="button" onClick={retry}>{site.status.retry}</button>
    </div>
  ) : null;

  let page;
  if (isHome) {
    page = (
      <PortfolioHome
        catalog={catalog}
        site={site}
        profile={defaultProfile}
        onNavigate={navigate}
        themeMode={settings.mode}
        onCycleTheme={(mode) => updateSettings({ mode })}
        settings={settings}
      />
    );
  } else if (isCatalog) {
    page = (
      <div className={pageClass} id="top" data-three3d-surface="projects">
        <SiteNav {...navProps} activeNav="projects" />
        <Suspense fallback={<RouteFallback loader={settings.loader} />}>
          <ProjectsCatalog catalog={catalog} routeSearch={routeSearch} onNavigate={navigate} copy={site.catalog} cardUI={settings.cardUI} cardEffects={settings.effects} shelfMotion={settings.motion} shelf3d={settings.shelf3d} featureRail={settings.featureRail} />
        </Suspense>
        <SiteFooter site={site} onNavigate={navigate} />
      </div>
    );
  } else if (isCertificates) {
    page = (
      <div className={pageClass} id="top" data-three3d-surface="certificates">
        <SiteNav {...navProps} activeNav="certificates" />
        <Suspense fallback={<RouteFallback loader={settings.loader} />}>
          <CertificatesIndex certificates={catalog.certificates} copy={site.certificatesPage} onNavigate={navigate} cardEffects={settings.effects} />
        </Suspense>
        <SiteFooter site={site} onNavigate={navigate} />
      </div>
    );
  } else if (isResume) {
    page = (
      <div className={pageClass} id="top" data-three3d-surface="resume">
        <SiteNav {...navProps} activeNav="resume" />
        <Suspense fallback={<RouteFallback loader={settings.loader} />}>
          <ResumePage
            profile={defaultProfile}
            certificates={catalog.certificates}
            projects={catalog.projects}
            collections={catalog.collections}
            routeSearch={routeSearch}
            backHref={previousAppRoute || "/"}
            onBack={(event) => goBackTo(event, "/")}
            projectLayout={resume.projectLayout}
            onProjectLayoutChange={resume.setProjectLayout}
            projectDensity={resume.projectDensity}
            onProjectDensityChange={resume.setProjectDensity}
            sectionLayout={resume.layoutMode}
            surface={resume.surface}
            onNavigate={navigate}
          />
        </Suspense>
        <SiteFooter site={site} onNavigate={navigate} />
      </div>
    );
  } else if (isSettings) {
    page = (
      <div className={pageClass} id="top">
        <SiteNav {...navProps} activeNav="settings" />
        <main className="settings-page">
          <header className="settings-page-heading">
            <p className="settings-page-eyebrow">Portfolio preferences</p>
            <h1>{site.profile.cardStudio?.title || "Design settings"}</h1>
            <p>Changes show straight away and stay in this browser. Copy a design to make it the one every visitor sees.</p>
          </header>
          <span className="lights-rule" data-lights="line" aria-hidden="true" />
          <Suspense fallback={<RouteFallback loader={settings.loader} />}>
            <ExperienceStudio {...designProps} onOpenSection={(section) => setWantedSection({ section })} sharedDesign={new URLSearchParams(routeSearch).get("design")} />
          </Suspense>
          <h2 className="settings-page-subheading">Cards, shelves and pages</h2>
          <div className="settings-workbench">
            <Suspense fallback={<RouteFallback loader={settings.loader} />}>
              <CardStudio
                settings={settings.cardUI}
                onApply={(cardUI, loader) => {
                  updateCardUISettings(cardUI);
                  updateLoaderSettings(loader);
                }}
                themeMode={settings.mode}
                previewProject={cardPreviewProject}
                previewProjects={cardPreviewProjects}
                previewCertificates={catalog.certificates}
                copy={site.profile.cardStudio}
                loaderSettings={settings.loader}
                layoutSettings={settings.layout}
                onLayoutApply={updateLayoutSettings}
                effectsSettings={settings.effects}
                onEffectsApply={updateCardEffectsSettings}
                motionSettings={settings.motion}
                onMotionApply={updateShelfMotionSettings}
                shelf3dSettings={settings.shelf3d}
                onShelf3dApply={updateShelf3dSettings}
                featureRailSettings={settings.featureRail}
                onFeatureRailChange={updateFeatureRailSettings}
                three3dSettings={settings.three3d}
                onThree3dApply={updateThree3dSettings}
                three3dPalette={three3dPalette}
                reducedMotion={settings.reducedMotion}
                lookSettings={settings.look}
                onLookApply={updateSiteLookSettings}
                shelfCollections={catalog.collections}
                shelfProjects={sortedProjects}
                resumeProjectLayout={resume.projectLayout}
                onResumeProjectLayoutChange={resume.setProjectLayout}
                resumeProjectDensity={resume.projectDensity}
                onResumeProjectDensityChange={resume.setProjectDensity}
                resumeLayoutMode={resume.layoutMode}
                onResumeLayoutModeChange={resume.setLayoutMode}
                resumeSurface={resume.surface}
                onResumeSurfaceChange={resume.setSurface}
                wanted={wantedSection}
              />
            </Suspense>
          </div>
        </main>
        <SiteFooter site={site} onNavigate={navigate} />
      </div>
    );
  } else if (isCertificateRoute) {
    page = certificate ? (
      <div className={pageClass} id="top" data-three3d-surface="certificates">
        <SiteNav {...navProps} activeNav="certificates" isDetail />
        <Suspense fallback={<RouteFallback loader={settings.loader} />}>
          <CertificateShowcase data={certificate} copy={site.certificate} onBack={(event) => goBackTo(event, "/certificates")} />
        </Suspense>
        <SiteFooter site={site} onNavigate={navigate} />
      </div>
    ) : (
      <div className={pageClass} id="top" data-three3d-surface="certificates">
        <SiteNav {...navProps} activeNav="certificates" isDetail />
        <MissingPage
          site={site}
          title="Certificate not found"
          description="This certificate is not in the local records. Browse the certificate shelf instead."
          backHref="/certificates"
          backLabel={site.certificate.back}
          lights={false}
          onNavigate={navigate}
        />
        <SiteFooter site={site} onNavigate={navigate} />
      </div>
    );
  } else if (isProjectRoute) {
    page = projectSummary ? (
      <div className={pageClass} id="top" data-three3d-surface="projects">
        <SiteNav {...navProps} activeNav="projects" isDetail />
        <Suspense fallback={<RouteFallback loader={settings.loader} />}>
          <ProjectDetail
            project={projectSummary}
            detail={detail}
            devices={catalog.devices}
            isLoading={detailLoading}
            error={detailError}
            onRetry={retryDetail}
            onNavigate={navigate}
            onBack={(event) => goBackTo(event, "/projects")}
            backHref={previousAppRoute || "/projects"}
            backLabel={previousAppPath === "/resume" ? "Back to resume projects" : site.detail.backToCatalog}
            previousProject={previousProject}
            nextProject={nextProject}
            relatedProjects={relatedProjects}
            featureRail={settings.featureRail}
            cardUI={settings.cardUI}
            fx={settings.effects}
            featuredVariant={settings.look.featured === "rail" ? "rail" : "poster"}
            copy={site.detail}
            loader={settings.loader}
            siteMode={settings.mode}
            playgroundTheme={settings.playgroundTheme}
            onPlaygroundThemeChange={(value) => updatePlaygroundThemeSettings({ playgroundTheme: value })}
            onPlaygroundThemeSwitched={(mode) => {
              // A pinned playground keeps its own look; an unpinned one speaks for the whole site.
              if (!playgroundThemeDrivesSite(settings.playgroundTheme)) return;
              if (mode !== settings.mode) updateSettings({ mode });
            }}
          />
        </Suspense>
        {!detailLoading && <SiteFooter site={site} onNavigate={navigate} />}
      </div>
    ) : (
      <div className={pageClass} id="top" data-three3d-surface="projects">
        <SiteNav {...navProps} activeNav="projects" isDetail />
        <MissingPage site={site} title={site.detail.notFoundTitle} description={site.detail.notFoundDescription} onNavigate={navigate} />
        <SiteFooter site={site} onNavigate={navigate} />
      </div>
    );
  } else {
    page = (
      <div className={pageClass} id="top">
        <SiteNav {...navProps} isDetail />
        <MissingPage
          site={site}
          title="Page not found"
          description="This page is not part of the portfolio. Browse the catalog to find every supplied build."
          backHref="/"
          backLabel="Back home"
          primaryHref="/projects"
          primaryLabel="Browse all projects"
          secondaryHref="/certificates"
          secondaryLabel="Browse certificates"
          onNavigate={navigate}
        />
        <SiteFooter site={site} onNavigate={navigate} />
      </div>
    );
  }

  // One fixed colour wash + pattern layer for the whole site, driven purely by the data-attributes
  // useTheme puts on <html>. It sits behind every page rather than inside one, so a look change is
  // visible on the catalog, the certificates and a 404 too — and so image surfaces are never
  // tinted, because they paint over it.
  return (
    <ExperienceContext.Provider value={running}>
      <span className="site-look-layer" aria-hidden="true" />
      <Backdrop experience={running} />
      {/* The certificate pages stay as they are. */}
      {!isCertificates && !isCertificateRoute && (
        <ProjectLights projects={projects} palette={three3dPalette} experience={running} page={normalizedPath} onOpen={navigate} />
      )}
      <SiteStage settings={settings} projects={catalog.projects} />
      {viewError}
      {isLoading && !projects.length ? <AppGate loader={settings.loader} /> : page}
      {settings.dock && !isSettings && (
        <Suspense fallback={null}>
          <DesignDock {...designProps} />
        </Suspense>
      )}
      <ToastHost />
    </ExperienceContext.Provider>
  );
}

export default App;
