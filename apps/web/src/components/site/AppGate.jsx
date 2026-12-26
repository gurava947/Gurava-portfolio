import { LoadSpinner } from "@portfolio/ui/LoadSpinner";
import Skeleton from "@portfolio/ui/Skeleton";

// What a visitor sees while the project list is on its way, or when it did not come.
export default function AppGate({ error, onRetry, loader = {} }) {
  if (error) {
    return (
      <main id="main" className="page-wait">
        <div className="lab-workspace-wide">
          <h1>The projects did not load</h1>
          <p role="alert">{error}</p>
          <button type="button" className="ui-button is-primary" onClick={onRetry}>Try again</button>
        </div>
      </main>
    );
  }
  const signIsOff = loader.enabled === false && loader.labels === false;
  return (
    <main id="main" className="page-wait" aria-busy="true">
      <div className="lab-workspace-wide">
        <Skeleton label={signIsOff ? "Loading the projects" : ""} lines={[55, 90, 70]} cards={6} />
        <LoadSpinner settings={loader} label="Loading the projects" size="lg" />
      </div>
    </main>
  );
}
