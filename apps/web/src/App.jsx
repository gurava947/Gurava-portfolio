import { Suspense, lazy, useEffect, useMemo } from "react";
import "@portfolio/ui/styles/tokens.css";
import "@portfolio/ui/styles/theme.css";
import "@portfolio/ui/styles/controls.css";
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
import "./styles/site-header.css";
import "./styles/site-footer.css";
import { LoadSpinner } from "@portfolio/ui/LoadSpinner";
import ToastHost from "@portfolio/ui/ToastHost";
import Backdrop from "./components/motion/Backdrop";
import ProjectLights from "./components/motion/ProjectLights";
import SiteStage from "./components/motion/SiteStage";
import AppGate from "./components/site/AppGate";
import MissingPage from "./components/site/MissingPage";
import SiteFooter from "./components/site/SiteFooter";
import SiteHeader from "./components/site/SiteHeader";
import { describePage } from "./config/pages";
import { playgroundThemeDrivesSite } from "./config/themeSync";
import { ExperienceContext } from "./hooks/useAnimation";
import { useCatalog } from "./hooks/useCatalog";
import { useProjectDetail } from "./hooks/useProjectDetail";
import { useResumeLayout } from "./hooks/useResumeLayout";
import { useRoute } from "./hooks/useRoute";
import { useTheme } from "./hooks/useTheme";
import { attachImageFallbacks } from "./utils/imageFallback";

// Each page is loaded when it is opened, so none of them carries the others.
const HomePage = lazy(() => import("./components/home/HomePage"));
const ProjectDetail = lazy(() => import("./components/ProjectDetail"));
const ProjectsCatalog = lazy(() => import("./components/ProjectsCatalog"));
const CertificatesIndex = lazy(() => import("./components/CertificatesIndex"));
const CertificateShowcase = lazy(() => import("./components/CertificateShowcase"));
const ResumePage = lazy(() => import("./components/ResumePage"));
const SettingsPage = lazy(() => import("./components/SettingsPage"));
const DesignDock = lazy(() => import("./components/design/DesignDock"));

const NONE = [];
const RELATED = 10;

function RouteFallback({ loader }) {
  return (
    <div className="lab-route-fallback" aria-busy="true">
      <LoadSpinner settings={loader} label="Loading page" size="lg" />
    </div>
  );
}

function decodeSegment(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// The neighbours of a project in the catalogue, and others like it: its own shelf first.
function aroundProject(project, sorted) {
  const at = project ? sorted.findIndex(({ id }) => id === project.id) : -1;
  if (at < 0) return { previous: null, next: null, related: NONE };
  const others = sorted.filter(({ id }) => id !== project.id);
  const sameShelf = others.filter(({ collection }) => collection === project.collection);
  const otherShelves = others.filter(({ collection }) => collection !== project.collection);
  return { previous: sorted[at - 1] || null, next: sorted[at + 1] || null, related: [...sameShelf, ...otherShelves].slice(0, RELATED) };
}

export default function App() {
  const { catalog, isLoading, isStale, error, retry } = useCatalog();
  const theme = useTheme();
  const { settings, updateSettings } = theme;
  const running = useMemo(
    () => (settings.reducedMotion ? { ...settings.experience, motion: "off" } : settings.experience),
    [settings.experience, settings.reducedMotion],
  );
  const { path, search, previousRoute, navigate, goBackTo } = useRoute(running);
  const resume = useResumeLayout();

  const projects = catalog?.projects || NONE;
  const certificates = catalog?.certificates || NONE;
  const site = catalog?.site;
  const profile = site?.profile?.defaultValues || {};
  const projectMatch = path.match(/^\/projects\/([^/]+)(?:\/(?:playground|preview))?$/);
  const certificateMatch = path.match(/^\/certificates\/([^/]+)$/);
  const projectId = projectMatch ? decodeSegment(projectMatch[1]) : "";
  const certificateSlug = certificateMatch ? decodeSegment(certificateMatch[1]) : "";
  const project = projects.find(({ id }) => id === projectId) || null;
  const certificate = certificates.find(({ slug }) => slug === certificateSlug) || null;
  const { detail, error: detailError, isLoading: detailLoading, retry: retryDetail } = useProjectDetail(project?.id || null);

  /* Sorted once for each load of the data. These lists feed the memoised settings panels, and a new
     array would make every panel draw again as though a setting had changed. */
  const sortedProjects = useMemo(() => [...projects].sort((left, right) => left.sortOrder - right.sortOrder), [projects]);
  const withPicture = useMemo(() => sortedProjects.filter(({ thumbnail, image }) => thumbnail || image).slice(0, 6), [sortedProjects]);
  const palette = useMemo(() => ({
    primary: settings.primary,
    secondary: settings.secondary,
    accent: settings.accent,
    mode: settings.mode,
  }), [settings.primary, settings.secondary, settings.accent, settings.mode]);

  useEffect(() => (site?.imageFallback ? attachImageFallbacks(site.imageFallback) : undefined), [site?.imageFallback]);
  useEffect(() => {
    document.title = describePage(path, { certificate, project }).title;
  }, [path, certificate, project]);

  if (!catalog || !site) return <AppGate error={catalog ? "" : error} onRetry={retry} loader={settings.loader} />;

  const design = {
    settings,
    onExperience: theme.updateExperienceSettings,
    onThree3d: theme.updateThree3dSettings,
    onLook: theme.updateSiteLookSettings,
    onSettings: updateSettings,
    onApply: theme.applyDesign,
    onReset: theme.resetDesign,
  };
  const missing = { site, onNavigate: navigate };

  // Each page says what it shows, which link of the menu it belongs to and which 3D scene goes behind it.
  const pages = {
    home: () => ({
      active: "home",
      view: <HomePage catalog={catalog} site={site} profile={profile} settings={settings} onNavigate={navigate} />,
    }),
    projects: () => ({
      active: "projects",
      surface: "projects",
      view: (
        <ProjectsCatalog catalog={catalog} routeSearch={search} onNavigate={navigate} copy={site.catalog} cardUI={settings.cardUI} cardEffects={settings.effects} shelfMotion={settings.motion} shelf3d={settings.shelf3d} featureRail={settings.featureRail} />
      ),
    }),
    project: () => {
      if (!project) {
        return {
          active: "projects",
          surface: "projects",
          view: <MissingPage {...missing} projects={projects} title={site.detail.notFoundTitle} description={site.detail.notFoundDescription} />,
        };
      }
      const { previous, next, related } = aroundProject(project, sortedProjects);
      return {
        active: "projects",
        surface: "projects",
        // The footer would jump down the page when the project arrives.
        footer: !detailLoading,
        view: (
          <ProjectDetail
            project={project}
            detail={detail}
            devices={catalog.devices}
            isLoading={detailLoading}
            error={detailError}
            onRetry={retryDetail}
            onNavigate={navigate}
            onBack={(event) => goBackTo(event, "/projects")}
            backHref={previousRoute || "/projects"}
            backLabel={previousRoute.split(/[?#]/, 1)[0] === "/resume" ? "Back to resume projects" : site.detail.backToCatalog}
            previousProject={previous}
            nextProject={next}
            relatedProjects={related}
            featureRail={settings.featureRail}
            cardUI={settings.cardUI}
            fx={settings.effects}
            featuredVariant={settings.look.featured === "rail" ? "rail" : "poster"}
            copy={site.detail}
            loader={settings.loader}
            siteMode={settings.mode}
            playgroundTheme={settings.playgroundTheme}
            onPlaygroundThemeChange={(playgroundTheme) => theme.updatePlaygroundThemeSettings({ playgroundTheme })}
            onPlaygroundThemeSwitched={(mode) => {
              // A pinned playground keeps its own look; an unpinned one speaks for the whole site.
              if (playgroundThemeDrivesSite(settings.playgroundTheme) && mode !== settings.mode) updateSettings({ mode });
            }}
          />
        ),
      };
    },
    certificates: () => ({
      active: "certificates",
      surface: "certificates",
      view: <CertificatesIndex certificates={certificates} copy={site.certificatesPage} onNavigate={navigate} cardEffects={settings.effects} />,
    }),
    certificate: () => ({
      active: "certificates",
      surface: "certificates",
      view: certificate ? (
        <CertificateShowcase data={certificate} copy={site.certificate} onBack={(event) => goBackTo(event, "/certificates")} />
      ) : (
        <MissingPage
          {...missing}
          title="Certificate not found"
          description="No certificate lives at this address. All of them are on the certificates page."
          backHref="/certificates"
          backLabel={site.certificate.back}
          lights={false}
        />
      ),
    }),
    resume: () => ({
      active: "resume",
      surface: "resume",
      view: (
        <ResumePage
          profile={profile}
          certificates={certificates}
          projects={projects}
          collections={catalog.collections}
          routeSearch={search}
          backHref={previousRoute || "/"}
          onBack={(event) => goBackTo(event, "/")}
          projectLayout={resume.projectLayout}
          onProjectLayoutChange={resume.setProjectLayout}
          projectDensity={resume.projectDensity}
          onProjectDensityChange={resume.setProjectDensity}
          sectionLayout={resume.layoutMode}
          surface={resume.surface}
          onNavigate={navigate}
        />
      ),
    }),
    settings: () => ({
      active: "settings",
      view: (
        <SettingsPage
          site={site}
          catalog={catalog}
          theme={theme}
          resume={resume}
          design={design}
          previewProject={withPicture[0] || projects[0] || null}
          previewProjects={withPicture}
          projects={sortedProjects}
          palette={palette}
          sharedDesign={new URLSearchParams(search).get("design")}
        />
      ),
    }),
    missing: () => ({
      active: "",
      view: (
        <MissingPage
          {...missing}
          title="Page not found"
          description="Nothing lives at this address. The projects and the certificates are one step away."
          backHref="/"
          backLabel="Back home"
          secondaryHref="/certificates"
          secondaryLabel="Browse certificates"
        />
      ),
    }),
  };
  const ROUTES = { "/": "home", "/projects": "projects", "/certificates": "certificates", "/resume": "resume", "/settings": "settings" };
  const name = ROUTES[path] || (projectMatch && "project") || (certificateMatch && "certificate") || "missing";
  const { active, surface, view, footer = true } = pages[name]();

  // One fixed colour wash and pattern for the whole site, driven by the data-attributes useTheme puts on
  // <html>. It sits behind every page, so a change shows everywhere and never tints a picture.
  return (
    <ExperienceContext.Provider value={running}>
      <span className="site-look-layer" aria-hidden="true" />
      <Backdrop experience={running} />
      {/* The certificate pages stay as they are. */}
      {name !== "certificates" && name !== "certificate" && (
        <ProjectLights projects={projects} palette={palette} experience={running} page={path} onOpen={navigate} />
      )}
      <SiteStage settings={settings} projects={projects} />
      {error && (
        <div className="portfolio-data-warning" role="status" data-stale={String(isStale)}>
          <span>{error}</span>
          <button type="button" className="ui-button is-small" onClick={retry}>{site.status.retry}</button>
        </div>
      )}
      {isLoading && !projects.length ? <AppGate loader={settings.loader} /> : (
        <div
          className={`${name === "home" ? "portfolio-home" : "project-detail-page lab-page"} theme-${settings.mode === "dark" ? "dark" : "light"}`}
          id="top"
          data-three3d-surface={surface}
        >
          <SiteHeader
            active={active}
            site={site}
            profile={profile}
            collections={catalog.collections}
            counts={catalog.counts}
            mode={settings.mode}
            onMode={(mode) => updateSettings({ mode })}
            onNavigate={navigate}
          />
          <Suspense key={name} fallback={<RouteFallback loader={settings.loader} />}>{view}</Suspense>
          {footer && <SiteFooter site={site} onNavigate={navigate} />}
        </div>
      )}
      {settings.dock && name !== "settings" && (
        <Suspense fallback={null}>
          <DesignDock {...design} />
        </Suspense>
      )}
      <ToastHost />
    </ExperienceContext.Provider>
  );
}
