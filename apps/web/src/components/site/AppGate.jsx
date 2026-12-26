import { LoadSpinner } from "@portfolio/ui/LoadSpinner";

// What a visitor sees while the project list is on its way, or when it did not come.
export default function AppGate({ error, onRetry, loader }) {
  return (
    <main className="portfolio-data-state" role={error ? "alert" : undefined} aria-busy={error ? undefined : "true"}>
      <div className={`app-gate${error ? " is-error" : ""}`}>
        {error
          ? <span className="app-gate-mark is-error" aria-hidden="true">!</span>
          : <LoadSpinner settings={loader} label="Loading the project catalog" size="lg" />}
        {error && <p>{error}</p>}
        {error && <button type="button" className="ui-button is-primary" onClick={onRetry}>Retry</button>}
      </div>
    </main>
  );
}
