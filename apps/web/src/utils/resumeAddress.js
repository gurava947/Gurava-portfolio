// The project list on the resume page keeps its search in the address, so a visitor who opens a project and
// comes back finds the list as it was. The page number is always there while the list is open.
const KEYS = ["resume_q", "resume_collection", "resume_technology", "resume_page"];

export const NO_FILTERS = { query: "", collection: "", technology: "", page: 1 };

export function readResumeFilters(search) {
  const params = new URLSearchParams(search);
  return {
    query: params.get("resume_q") || "",
    collection: params.get("resume_collection") || "",
    technology: params.get("resume_technology") || "",
    page: Math.max(1, Number.parseInt(params.get("resume_page") || "1", 10) || 1),
  };
}

export const listIsInAddress = (search) => KEYS.some((key) => new URLSearchParams(search).has(key));

// `filters` is null while the list is closed.
export function writeResumeFilters(filters) {
  const params = new URLSearchParams(window.location.search);
  KEYS.forEach((key) => params.delete(key));
  if (filters) {
    if (filters.query.trim()) params.set("resume_q", filters.query.trim());
    if (filters.collection) params.set("resume_collection", filters.collection);
    if (filters.technology) params.set("resume_technology", filters.technology);
    params.set("resume_page", String(filters.page));
  }
  const query = params.toString();
  const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  window.history.replaceState({ ...window.history.state, appRoute: true, appScrollY: window.scrollY }, "", url);
}
