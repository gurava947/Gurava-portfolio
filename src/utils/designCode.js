// Turns a design into text and back. The text is plain JSON holding only what differs from the
// built-in defaults, and it is the same format as src/data/design.json.

const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

export function designDiff(design, base) {
  const diff = {};
  Object.entries(design).forEach(([group, value]) => {
    if (same(value, base[group])) return;
    if (value === null || typeof value !== "object") {
      diff[group] = value;
      return;
    }
    diff[group] = Object.fromEntries(Object.entries(value).filter(([key, item]) => !same(item, base[group]?.[key])));
  });
  return diff;
}

export function encodeDesign(design, base) {
  return JSON.stringify(designDiff(design, base), null, 2);
}

// Returns null for anything that is not a design. Values are checked again when it is applied.
export function decodeDesign(text, groups) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const known = Object.entries(parsed).filter(([key]) => groups.includes(key));
  return known.length || !Object.keys(parsed).length ? Object.fromEntries(known) : null;
}

export function designToParam(design, base) {
  const bytes = new TextEncoder().encode(JSON.stringify(designDiff(design, base)));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function designFromParam(param, groups) {
  try {
    const binary = atob(param.replace(/-/g, "+").replace(/_/g, "/"));
    return decodeDesign(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))), groups);
  } catch {
    return null;
  }
}
