import { describe, expect, it } from "vitest";
import { DEFAULT_THEME_SETTINGS, SITE_SETTINGS, pickDesign, withChanges } from "./design";
import { SETTINGS_SECTIONS, allRows, changedPaths, changesFor, isShown, readPath, resetChanges, rowChanges, sectionPaths } from "./settingsCatalog";

const rowsOf = (section) => section.groups.flatMap((group) => allRows(group.rows));
const ROWS = SETTINGS_SECTIONS.flatMap(rowsOf);
const VALUES = ROWS.filter((row) => row.kind !== "preset" && row.kind !== "animation");

// Every value a design holds, as a path. The list of switched-off animations counts as one value.
const leaves = (value, path = []) => (value && typeof value === "object" && !Array.isArray(value)
  ? Object.entries(value).flatMap(([key, item]) => leaves(item, [...path, key]))
  : [path.join(".")]);

const valuesFor = (row) => {
  if (row.kind === "choice") return row.options.map(({ id }) => id);
  if (row.kind === "toggle") return [true, false];
  if (row.kind === "colour") return [row.empty, "#a1b2c3"];
  const { min, max, step } = row.range;
  return [min, min + step, max];
};

describe("settings catalogue", () => {
  it("has a control for every value of a design", () => {
    const offered = SETTINGS_SECTIONS.flatMap(sectionPaths);
    expect(leaves(pickDesign(DEFAULT_THEME_SETTINGS)).filter((path) => !offered.includes(path))).toEqual([]);
  });

  it("offers each value once", () => {
    const paths = ROWS.filter((row) => row.kind !== "preset" && row.kind !== "animation").map(({ path }) => path);
    expect(paths.filter((path, index) => paths.indexOf(path) !== index)).toEqual([]);
  });

  it("only offers values the site accepts", () => {
    VALUES.forEach((row) => {
      valuesFor(row).forEach((value) => {
        const next = withChanges(DEFAULT_THEME_SETTINGS, rowChanges(row, value));
        expect(readPath(next, row.path), `${row.path} = ${value}`).toEqual(value);
      });
    });
  });

  it("keeps the usual values of a slider inside its range", () => {
    VALUES.filter((row) => row.steps).forEach((row) => {
      row.steps.forEach(({ value }) => {
        expect(value, row.path).toBeGreaterThanOrEqual(row.range.min);
        expect(value, row.path).toBeLessThanOrEqual(row.range.max);
        expect((value - row.range.min) / row.range.step, `${row.path} ${value}`).toBeCloseTo(Math.round((value - row.range.min) / row.range.step), 6);
      });
    });
  });

  it("shows which ready choice is on after it is picked", () => {
    ROWS.filter((row) => row.kind === "preset").forEach((row) => {
      row.options.forEach((option) => {
        const next = withChanges(DEFAULT_THEME_SETTINGS, option.changes);
        const active = row.active(next);
        // Two layouts can fit the same places, so either name is right there.
        const same = row.options.find(({ id }) => id === active);
        expect(same && withChanges(DEFAULT_THEME_SETTINGS, same.changes), `${row.id}: ${option.id}`).toEqual(next);
      });
    });
  });

  it("shows the layout picked last, whichever was on before", () => {
    const row = ROWS.find(({ id }) => id === "layoutEverywhere");
    row.options.forEach((before) => row.options.forEach((option) => {
      const next = withChanges(withChanges(DEFAULT_THEME_SETTINGS, before.changes), option.changes);
      expect(row.active(next), `${option.id} after ${before.id}`).toBe(option.id);
    }));
  });

  it("can always reach a row that depends on another value", () => {
    const paths = new Set(ROWS.map(({ path }) => path));
    const check = (row) => {
      Object.entries(row.needs || {}).forEach(([path, allowed]) => {
        expect(paths.has(path), `${row.label} needs ${path}`).toBe(true);
        allowed.forEach((value) => expect(isShown({ needs: { [path]: allowed } }, withChanges(DEFAULT_THEME_SETTINGS, changesFor(path, value)))).toBe(true));
      });
      row.rows?.forEach(check);
    };
    SETTINGS_SECTIONS.forEach(({ groups }) => groups.forEach(({ rows }) => rows.forEach(check)));
  });

  it("puts a section back to the site's own values and leaves the others alone", () => {
    const type = SETTINGS_SECTIONS.find(({ id }) => id === "type");
    const changed = withChanges(SITE_SETTINGS, { experience: { type: "mono", corners: 4, motion: "calm" }, look: { heading: "marker" } });
    expect(changedPaths(sectionPaths(type), changed).sort()).toEqual(["experience.corners", "experience.type", "look.heading"]);
    const back = withChanges(changed, resetChanges(sectionPaths(type)));
    expect(changedPaths(sectionPaths(type), back)).toEqual([]);
    expect(back.experience.motion).toBe("calm");
  });
});
