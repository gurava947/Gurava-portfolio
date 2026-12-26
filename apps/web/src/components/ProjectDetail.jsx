import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LoaderOverlay } from "@portfolio/ui/LoadSpinner";
import CodePlate from "@portfolio/ui/CodePlate";
import HeroWords from "@portfolio/ui/HeroWords";
import Icon from "@portfolio/ui/Icon";
import Skeleton from "@portfolio/ui/Skeleton";
import { Segments } from "@portfolio/ui/controls";
import { ProjectWorkspace } from "./ProjectWorkspace";
import FeatureRail from "./FeatureRail";
import PageHead from "./site/PageHead";
import { PLAYGROUND_THEME_OPTIONS } from "../config/themeSync";
import "../styles/project-page.css";

function resultOutput(result) {
  if (!result) return "";
  if (result.error) return result.error.trim();
  return result.stdout ? result.stdout.trimEnd() : "(no output)";
}

function caseInput(testCase) {
  return typeof testCase.input === "string" ? testCase.input : "";
}

function DetailError({ title, message, onRetry }) {
  return (
    <section className="lab-section">
      <div className="lab-workspace-wide">
        <div className="lab-detail-state" role="alert">
          <strong>{title}</strong>
          <p>{message}</p>
          <button className="ui-button is-primary" type="button" onClick={onRetry}>Try again</button>
        </div>
      </div>
    </section>
  );
}

// A visitor starts at the largest screen that is not larger than their own.
function firstDevice(devices) {
  const wide = devices.find((device) => device.id === "large") || devices[0];
  if (window.innerWidth >= 992) return wide.id;
  return (devices.filter((device) => device.width <= window.innerWidth).at(-1) || devices[0]).id;
}

function ReactPreview({ project, devices, copy, loader }) {
  const [deviceId, setDeviceId] = useState(() => firstDevice(devices));
  const [stageWidth, setStageWidth] = useState(0);
  const [ready, setReady] = useState(false);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const selectedDevice = devices.find((device) => device.id === deviceId) || devices[0];
  const frameWidth = selectedDevice.width + selectedDevice.frameBorder * 2;
  const frameHeight = selectedDevice.height + selectedDevice.frameBorder * 2;
  const scale = stageWidth ? Math.min(1, stageWidth / frameWidth) : 1;
  const previewUrl = `/preview.html?id=${encodeURIComponent(project.id)}&device=${encodeURIComponent(deviceId)}`;

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const updateWidth = () => {
      const styles = window.getComputedStyle(stage);
      const horizontalPadding = Number.parseFloat(styles.paddingLeft) + Number.parseFloat(styles.paddingRight);
      setStageWidth(Math.max(0, stage.clientWidth - horizontalPadding - 8));
    };
    updateWidth();
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(stage);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  useEffect(() => {
    setReady(false);
    let cancelled = false;
    let timer = 0;
    const startedAt = Date.now();
    const inspectFrame = () => {
      if (cancelled) return;
      let documentNode;
      try {
        documentNode = frameRef.current?.contentDocument;
      } catch {
        documentNode = null;
      }
      if (documentNode?.querySelector('[data-preview-state="ready"], [data-preview-state="error"]')) {
        setReady(true);
        return;
      }
      if (Date.now() - startedAt > 15000) {
        setReady(true);
        return;
      }
      timer = window.setTimeout(inspectFrame, 120);
    };
    timer = window.setTimeout(inspectFrame, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [deviceId, project.id]);

  return (
    <section className="lab-workspace-section lab-preview-section" id="preview" aria-labelledby="preview-title">
      <div className="lab-workspace-wide">
        <div className="lab-workspace-panel lab-build-panel">
          <div className="lab-build-toolbar">
            <h2 id="preview-title">{copy.previewTitle}</h2>
            <Segments
              label="Screen size"
              hideLabel
              options={devices.map(({ id, label, width }) => ({ id, label: <>{label}<small>{width} px</small></> }))}
              value={deviceId}
              onChange={setDeviceId}
            />
            <a className="ui-round is-small" href={previewUrl} target="_blank" rel="noreferrer" aria-label={copy.openInNewTab} title={copy.openInNewTab}>
              <Icon name="out" size={18} />
            </a>
          </div>
          <div className="lab-build-stage" ref={stageRef}>
            <div className="device-frame-sizer" style={{ width: frameWidth * scale, height: frameHeight * scale }}>
              <div
                className="device-frame"
                style={{ width: frameWidth, height: frameHeight, padding: selectedDevice.frameBorder, transform: `scale(${scale})` }}
              >
                <iframe
                  ref={frameRef}
                  key={deviceId}
                  className="preview-frame lab-build-frame"
                  src={previewUrl}
                  title={`${project.title} live preview`}
                  loading="lazy"
                  style={{ width: selectedDevice.width, height: selectedDevice.height }}
                />
                {!ready && (
                  <LoaderOverlay settings={loader} label={copy.loadingPreview} className="lab-build-loading" />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PythonWorkspace({ project, loader, siteMode, playgroundTheme, onPlaygroundThemeChange, onPlaygroundThemeSwitched }) {
  const data = project.data || {};
  const tests = data.tests || {};
  const testCases = Array.isArray(tests.cases) ? tests.cases : [];
  const instructions = Array.isArray(data.instructions) ? data.instructions : [];
  const brief = data.brief || {};
  const sections = Array.isArray(brief.sections) ? brief.sections : [];
  const [status, setStatus] = useState(null);
  const results = Array.isArray(status?.results) ? status.results : [];

  return (
    <>
      <section className="lab-workspace-section" id="workspace" aria-labelledby="workspace-title">
        <div className="lab-workspace-wide">
          <header className="lab-section-heading">
            <h2 id="workspace-title">Run it here</h2>
            <p className="lab-section-note">My solution is loaded and has already run once. Change anything and run it again.</p>
            <Segments
              label="Playground theme"
              hideLabel
              options={PLAYGROUND_THEME_OPTIONS.map(({ value, label }) => ({ id: value, label }))}
              value={playgroundTheme}
              onChange={(value) => onPlaygroundThemeChange?.(value)}
            />
          </header>
          <div className="lab-workspace-panel">
            <ProjectWorkspace
              project={project}
              onStatus={setStatus}
              loader={loader}
              siteMode={siteMode}
              playgroundTheme={playgroundTheme}
              onPlaygroundTheme={onPlaygroundThemeSwitched}
            />
          </div>
        </div>
      </section>

      <section className="lab-section lab-tests-section" id="tests">
        <div className="lab-workspace-wide">
          <header className="lab-section-heading">
            <h2>Test cases</h2>
            <div className="lab-test-badges">
              {tests.derived && <span className="lab-badge">Derived from tutorial</span>}
              {testCases.every((testCase) => !caseInput(testCase).trim()) && (
                <span className="lab-badge">No input required</span>
              )}
            </div>
          </header>
          {tests.note && <p className="lab-section-note lab-tests-note">{tests.note}</p>}
          {testCases.length === 0 ? (
            <div className="lab-empty-tests">
              <strong>This project has no test cases yet.</strong>
              <p>The playground still runs any code you write.</p>
            </div>
          ) : (
            <div className="lab-test-grid">
              {testCases.map((testCase) => {
                const result = results.find((item) => item.caseId === testCase.id);
                const input = caseInput(testCase);
                const resultState = !status
                  ? "waiting"
                  : result
                    ? result.passed ? "passed" : "failed"
                    : "not-run";
                return (
                  <article className={`lab-test-card is-${resultState}`} key={testCase.id}>
                    <div className="lab-test-card-heading">
                      <h3>{testCase.name}</h3>
                      <span className={`lab-test-state state-${resultState}`}>
                        {resultState === "passed" ? "Passed" : resultState === "failed" ? "Failed" : resultState === "not-run" ? "Not run" : "Waiting"}
                      </span>
                    </div>
                    <dl>
                      <div>
                        <dt>Input</dt>
                        <dd>{input.trim() ? <pre>{input}</pre> : <span className="lab-test-empty">{testCase.inputPlaceholder || "No input — this program reads no input."}</span>}</dd>
                      </div>
                      <div>
                        <dt>Expected output</dt>
                        <dd><pre>{testCase.expectedOutput || "(empty output)"}</pre></dd>
                      </div>
                      <div>
                        <dt>Actual output</dt>
                        <dd>
                          {result
                            ? <pre className={result.error ? "has-error" : undefined}>{resultOutput(result)}</pre>
                            : <span className="lab-test-empty">
                              {status ? "Not part of the latest run." : "Waiting for the first automatic run…"}
                            </span>}
                        </dd>
                      </div>
                    </dl>
                    {result && <p className="lab-test-runtime">Executed in {result.runtimeMs.toFixed(2)} ms</p>}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="lab-section lab-description-section" id="description">
        <div className="lab-workspace-wide">
          <header className="lab-section-heading">
            <h2>How {project.title} works</h2>
          </header>
          <div className="lab-description-grid">
            <div className="lab-description-copy">
              <p className="lab-lead">{brief.summary || project.description}</p>
              {sections.map((section) => (
                <section className="lab-brief-section" key={section.heading}>
                  <h3>{section.heading}</h3>
                  {section.body && <p>{section.body}</p>}
                  {section.code && <pre className="lab-code-block"><code>{section.code}</code></pre>}
                  {Array.isArray(section.points) && section.points.length > 0 && (
                    <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul>
                  )}
                </section>
              ))}
              {brief.note && <p className="lab-brief-note">{brief.note}</p>}
            </div>
            <aside className="lab-output-card">
              <h3>What it prints</h3>
              <pre>{brief.expectedOutput || testCases[0]?.expectedOutput || "(nothing)"}</pre>
              <p>The playground above runs the same program in your browser.</p>
            </aside>
          </div>
        </div>
      </section>

      {instructions.length > 0 && (
        <section className="lab-section lab-instructions-section">
          <div className="lab-workspace-wide">
            <header className="lab-section-heading">
              <h2>Working in the playground</h2>
            </header>
            <ol className="lab-instructions">{instructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ol>
          </div>
        </section>
      )}
    </>
  );
}

export default function ProjectDetail({
  project,
  detail,
  devices,
  isLoading,
  error,
  onRetry,
  onNavigate,
  onBack,
  backHref = "/projects",
  backLabel,
  previousProject,
  nextProject,
  copy,
  loader,
  relatedProjects = [],
  featureRail,
  featuredVariant = "poster",
  cardUI = {},
  fx = {},
  siteMode = "light",
  playgroundTheme = "follow",
  onPlaygroundThemeChange,
  onPlaygroundThemeSwitched,
}) {
  const fullProject = detail || project;
  const data = fullProject.data || {};
  const isPython = fullProject.previewType === "python";
  const pythonFacts = Array.isArray(data.facts) ? data.facts : [];
  const facts = isPython && pythonFacts.length > 0
    ? pythonFacts
    : [
      { label: copy.collection, value: fullProject.collectionLabel },
      { label: "Practice", value: fullProject.practiceLabel },
    ].filter((fact) => fact.value);
  const factValues = facts.map((fact) => fact.value);
  const technologies = (fullProject.technologies || []).filter((technology) => !factValues.includes(technology));
  const navigate = (event, destination) => {
    if (onNavigate) onNavigate(event, destination);
  };
  const previewDevices = devices?.[fullProject.deviceSet] || devices?.static || [];

  return (
    <main id="main" className="lab-main">
      <PageHead
        className="lab-detail-hero"
        gridClassName="lab-hero-grid"
        title={<HeroWords text={fullProject.title} />}
        lead={fullProject.description}
        back={{ href: backHref, label: backLabel || copy.backToCatalog, onClick: onBack }}
        onNavigate={navigate}
        aside={isPython && fullProject.cardCode && (
          <div className="lab-hero-aside">
            {/* The other projects on the same shelf circle this one. */}
            <i className="poster-ring" data-lights="ring" data-lights-group={fullProject.collection} aria-hidden="true" />
            <CodePlate code={fullProject.cardCode} output={fullProject.cardOutput} language={fullProject.language} />
          </div>
        )}
      >
        <div className="lab-detail-line">
          <dl className="lab-facts" aria-label={`Facts about ${fullProject.title}`}>
            {facts.map((fact) => (
              <div key={`${fact.label}-${fact.value}`}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          {technologies.length > 0 && (
            <ul className="ui-chips lab-hero-tech" aria-label={`${fullProject.title} is built with`}>
              {technologies.map((technology) => <li className="ui-chip" key={technology}>{technology}</li>)}
            </ul>
          )}
        </div>
      </PageHead>

      {isLoading && (
        <section className="lab-section">
          <div className="lab-workspace-wide"><Skeleton label="Loading project" lines={[30]} cards={1} /></div>
        </section>
      )}
      {!isLoading && error && <DetailError title={copy.previewError} message={error} onRetry={onRetry} />}
      {!isLoading && !error && detail && isPython && (
        <PythonWorkspace
          project={fullProject}
          loader={loader}
          siteMode={siteMode}
          playgroundTheme={playgroundTheme}
          onPlaygroundThemeChange={onPlaygroundThemeChange}
          onPlaygroundThemeSwitched={onPlaygroundThemeSwitched}
        />
      )}
      {!isLoading && !error && detail && !isPython && (
        <ReactPreview project={fullProject} devices={previewDevices} copy={copy} loader={loader} />
      )}

      {relatedProjects.length > 0 && (
        <section className="lab-section lab-related-section" aria-labelledby="lab-related-title">
          <div className="lab-workspace-wide">
            <header className="lab-section-heading">
              <h2 id="lab-related-title">More from {fullProject.collectionLabel || "this collection"}</h2>
            </header>
            <FeatureRail
              projects={relatedProjects}
              onNavigate={onNavigate}
              rail={featureRail}
              cardUI={cardUI}
              fx={fx}
              art={featuredVariant === "poster" ? "cover" : "contain"}
              eyebrow={`${fullProject.collectionLabel || "Collection"} builds`}
            />
          </div>
        </section>
      )}

      {!isLoading && detail && (previousProject || nextProject) && (
        <nav className="lab-project-nav" aria-label="Projects before and after">
          <div className="lab-workspace-wide lab-project-nav-inner">
            {previousProject ? (
              <a href={previousProject.route} onClick={(event) => navigate(event, previousProject.route)}>
                <span><Icon name="left" size={16} />{copy.previousProject}</span>
                <strong>{previousProject.title}</strong>
              </a>
            ) : <span />}
            {nextProject ? (
              <a className="is-next" href={nextProject.route} onClick={(event) => navigate(event, nextProject.route)}>
                <span>{copy.nextProject}<Icon name="right" size={16} /></span>
                <strong>{nextProject.title}</strong>
              </a>
            ) : <span />}
          </div>
        </nav>
      )}
    </main>
  );
}
