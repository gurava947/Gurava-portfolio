export const PROFILE_STORAGE_KEY = "myapp.guravva.profile.v1";

export function externalProfileUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

// A footer link reads better as "github.com/gurava947" than as its own full href, and the shorter
// string still says where the visitor is going. The complete URL stays on the link as its title.
export function profileLinkLabel(value) {
  const url = externalProfileUrl(value);
  if (!url) return String(value || "").trim();
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    const path = parsed.pathname.replace(/^\/+|\/+$/g, "");
    return path ? `${host}/${path}` : host;
  } catch {
    return String(value || "").trim();
  }
}

export function readSavedProfile(defaultProfile) {
  try {
    const saved = window.sessionStorage.getItem(PROFILE_STORAGE_KEY);
    if (!saved) return defaultProfile;
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return defaultProfile;
    const profile = { ...defaultProfile };
    Object.keys(defaultProfile).forEach((field) => {
      if (field !== "links" && typeof parsed[field] === "string") profile[field] = parsed[field];
    });
    if (typeof defaultProfile.email === "string") profile.email = defaultProfile.email;
    if (Array.isArray(parsed.links)) {
      profile.links = parsed.links
        .filter((link) => link && typeof link.label === "string" && link.label.trim() && typeof link.url === "string" && externalProfileUrl(link.url))
        .map(({ label, url }) => ({ label, url }));
    }
    return profile;
  } catch (error) {
    console.warn("Unable to read the saved profile.", error);
    return defaultProfile;
  }
}
