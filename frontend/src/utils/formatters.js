export function fmtDate(iso) {
  if (!iso) return "-";
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

export function clamp(s, n=80) {
  if (!s) return "";
  return s.length > n ? s.slice(0, n-1) + "…" : s;
}
