import { berlinToday } from "./brief-core.mjs";

export function landtagSlug(entry) {
  return String(entry?.id || "").replace(/^landtag-/, "");
}

export function nextLandtagEntries(entries, limit = 5, today = berlinToday()) {
  return (entries || [])
    .filter((e) => e?.nextDate && e.nextDate >= today)
    .sort(
      (a, b) =>
        a.nextDate.localeCompare(b.nextDate) ||
        String(a.state).localeCompare(String(b.state), "de"),
    )
    .slice(0, limit);
}
