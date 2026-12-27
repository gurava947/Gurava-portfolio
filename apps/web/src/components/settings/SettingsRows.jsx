import { startTransition, useId } from "react";
import { Group, Segments, Slider, Switch } from "@portfolio/ui/controls";
import Icon from "@portfolio/ui/Icon";
import StudioSelect from "@portfolio/ui/StudioSelect";
import { resolvePalette } from "../../config/experience";
import { changedPaths, isShown, allRows, readPath, resetChanges, rowChanges } from "../../config/settingsCatalog";
import { resolveThree3dPalette } from "../../config/three3d";
import { normalizeHexColor } from "../../utils/stageColor";
import OptionSketch from "./OptionSketch";
import PatternArt from "./PatternArt";

const noteOf = (options, value) => options.find(({ id }) => id === value)?.note;

// Tiles: choices that are easier to see than to read, or that need a sentence each.
function Tiles({ label, hint, options, value, onChange, art, look, hideLabel }) {
  return (
    <fieldset className="ui-row">
      <legend className={hideLabel ? "visually-hidden" : undefined}>{label}{hint && <small>{hint}</small>}</legend>
      <div className={`settings-tiles is-${look}`}>
        {options.map((option) => (
          <button key={option.id} type="button" className="settings-tile" aria-pressed={option.id === value} onClick={() => startTransition(() => onChange(option.id))}>
            {art?.(option)}
            <strong>{option.label}</strong>
            {option.note && <small>{option.note}</small>}
            {option.id === value && <Icon name="check" size={16} className="settings-tile-check" />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function PaletteArt({ id, colors, experience, mode }) {
  const { primary, secondary, accent, background } = colors?.[mode] || resolvePalette({ ...experience, palette: id }, mode);
  return (
    <span className="settings-slab" style={{ "--a": primary, "--b": secondary, "--c": accent, "--d": background }} aria-hidden="true">
      <i /><i /><i />
    </span>
  );
}

const isHex = (value) => Boolean(normalizeHexColor(value || ""));

// The colour a page really uses for this row. It can differ from the picked one, because text must stay readable.
function usedColour(row, settings) {
  const [group, , key] = row.path.split(".");
  if (group === "experience") return settings[key];
  if (group === "cardUI") return readPath(settings, row.path);
  return resolveThree3dPalette(settings.three3d, settings)[key];
}

function ColourField({ row, value, settings, onChange }) {
  const own = value !== row.empty;
  const used = usedColour(row, settings);
  const shown = isHex(used) ? used : own ? value : settings.primary;
  const adjusted = own && isHex(used) && used.toLowerCase() !== value.toLowerCase();
  return (
    <div className="settings-colour" role="group" aria-label={row.label}>
      <span className="settings-colour-name">{row.label}{row.note && <small>{row.note}</small>}</span>
      <button type="button" className="ui-chip" aria-pressed={!own} data-chosen={!own} onClick={() => onChange(row.empty)}>From the palette</button>
      <label className="settings-swatch" data-own={own} style={{ "--tile": shown }}>
        <input type="color" aria-label={`${row.label}, own colour`} value={own ? value : shown} onChange={(event) => onChange(event.target.value)} />
        <span>{own ? value : "Pick"}</span>
      </label>
      {adjusted && <p className="ui-note">Shown as {used}, so that text on it can be read.</p>}
    </div>
  );
}

function Choice({ row, value, onChange }) {
  const id = useId();
  const note = noteOf(row.options, value) || row.hint;
  if (row.menu) {
    return (
      <div className="settings-menu">
        <StudioSelect id={id} label={row.label} value={value} options={row.options.map((option) => ({ value: option.id, label: option.label }))} onChange={onChange} />
        {note && <p className="ui-note">{note}</p>}
      </div>
    );
  }
  return (
    <div>
      <Segments label={row.label} options={row.options} value={value} onChange={onChange} />
      {note && <p className="ui-note settings-note">{note}</p>}
    </div>
  );
}

function Fold({ row, ...shared }) {
  const paths = [...new Set(allRows(row.rows).map(({ path }) => path))];
  return (
    <Group title={row.label} note={fill(row.note, shared.counts)} open={row.open} nested>
      <SettingsRows rows={row.rows} {...shared} />
      {row.resets && (
        <button type="button" className="ui-button is-small" disabled={!changedPaths(paths, shared.design).length} onClick={() => shared.change(resetChanges(paths))}>
          Usual heights
        </button>
      )}
    </Group>
  );
}

// "{projects} projects" with the real number from the catalogue.
export const fill = (text, counts) => text?.replace(/\{(\w+)\}/g, (_, name) => counts[name] ?? "");

function Row({ row, design, settings, change }) {
  const { kind } = row;
  if (kind === "preset") {
    const active = row.active(design);
    const pick = (id) => change(row.options.find((option) => option.id === id).changes);
    const plain = !row.look && !row.options.some(({ note }) => note);
    if (plain) return <Segments label={row.label} hint={row.hint} options={row.options} value={active} onChange={pick} />;
    return (
      <Tiles
        label={row.label} hint={row.hint} options={row.options} value={active} onChange={pick} look={row.look || "words"}
        art={row.look === "pattern" ? ({ id }) => <PatternArt pattern={id} /> : undefined}
      />
    );
  }

  const set = (value) => change(rowChanges(row, value));
  if (kind === "animation") {
    return <Switch label={row.label} note={row.note} checked={!design.experience.off.includes(row.id)} onChange={set} />;
  }

  const value = readPath(design, row.path);
  if (kind === "toggle") return <Switch label={row.label} note={row.note} checked={value} onChange={set} />;
  if (kind === "colour") return <ColourField row={row} value={value} settings={settings} onChange={set} />;
  if (kind === "range") return <Slider label={row.label} hint={row.hint} value={value} range={row.range} unit={row.unit} show={row.show} steps={row.steps} onChange={set} />;
  if (row.look === "palette") {
    return (
      <Tiles
        label={row.label} options={row.options} value={value} onChange={set} look="palette"
        art={(option) => <PaletteArt {...option} experience={design.experience} mode={design.mode} />}
      />
    );
  }
  if (row.look === "pattern") {
    return <Tiles label={row.label} hideLabel={row.hideLabel} options={row.options} value={value} onChange={set} look="pattern" art={({ id }) => <PatternArt pattern={id} />} />;
  }
  if (row.look === "sketch") {
    return <Tiles label={row.label} hint={row.hint} options={row.options} value={value} onChange={set} look="sketch" art={({ id }) => <OptionSketch path={row.path} id={id} />} />;
  }
  return <Choice row={row} value={value} onChange={set} />;
}

// Rows arrive one after another when a section opens; --step is each one's turn. Sliders and switches share a
// line where there is room.
export default function SettingsRows({ rows, ...shared }) {
  return (
    <div className="settings-rows">
      {rows.filter((row) => isShown(row, shared.design)).map((row, index) => (
        <div className={`settings-row is-${row.kind}`} key={row.id || row.path || row.label} style={{ "--step": index }}>
          {row.kind === "fold" ? <Fold row={row} {...shared} /> : <Row row={row} {...shared} />}
        </div>
      ))}
    </div>
  );
}
