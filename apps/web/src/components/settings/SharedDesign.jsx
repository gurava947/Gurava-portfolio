import { useMemo, useState } from "react";
import { showToast } from "@portfolio/ui/toast";
import { DESIGN_GROUPS, completeDesign } from "../../config/design";
import { designFromParam } from "../../utils/designCode";

// A link can carry a design: /settings?design=… It never changes anything by itself.
export default function SharedDesign({ search, theme }) {
  const [answered, setAnswered] = useState(false);
  const shared = useMemo(() => {
    const param = new URLSearchParams(search).get("design");
    return param ? designFromParam(param, DESIGN_GROUPS) : null;
  }, [search]);
  if (!shared || answered) return null;

  const use = () => {
    theme.apply(completeDesign(shared));
    setAnswered(true);
    showToast("The shared design is on", { action: { label: "Undo", run: theme.undo } });
  };
  return (
    <section className="settings-offer" aria-label="Shared design">
      <p>This link carries a design. Using it replaces the one you have now.</p>
      <button type="button" className="ui-button is-primary is-small" onClick={use}>Use this design</button>
      <button type="button" className="ui-button is-small" onClick={() => setAnswered(true)}>Keep mine</button>
    </section>
  );
}
