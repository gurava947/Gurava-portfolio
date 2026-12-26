import { startTransition } from "react";
import Icon from "@portfolio/ui/Icon";
import { showToast } from "@portfolio/ui/toast";
import { surprise } from "../../utils/surprise";

// For every section at once. Nothing here asks "are you sure": each step can be taken back.
export default function SettingsTools({ theme }) {
  const run = (step) => () => startTransition(step);
  const resetAll = () => {
    theme.reset();
    showToast("Everything is back to the site's design", { action: { label: "Undo", run: theme.undo } });
  };
  return (
    <div className="settings-tools" role="group" aria-label="Design tools">
      <button type="button" className="ui-button is-small" onClick={run(theme.undo)} disabled={!theme.canUndo}><Icon name="undo" size={18} />Undo</button>
      <button type="button" className="ui-button is-small" onClick={run(theme.redo)} disabled={!theme.canRedo}><Icon name="redo" size={18} />Redo</button>
      <button type="button" className="ui-button is-small" onClick={run(() => theme.change(surprise()))}><Icon name="shuffle" size={18} />Surprise me</button>
      <button type="button" className="ui-button is-small" onClick={run(resetAll)}>Reset all</button>
    </div>
  );
}
