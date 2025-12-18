export const STATES = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "parsed", label: "Parsed" },
  { value: "failed", label: "Failed" },
  { value: "skipped", label: "Skipped" },
];

export function stateBadgeClass(state) {
  const s = (state || "").toLowerCase();
  if (s === "parsed") return "badge ok";
  if (s === "pending") return "badge warn";
  if (s === "failed") return "badge danger";
  if (s === "skipped") return "badge muted";
  return "badge";
}
