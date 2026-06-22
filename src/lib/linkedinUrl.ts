/** Normalize optional LinkedIn profile URL; returns null if empty or invalid. */
export function normalizeLinkedInProfileUrl(raw: string | undefined | null): string | null {
  const t = String(raw ?? "").trim();
  if (!t) return null;
  let href = t;
  if (!/^https?:\/\//i.test(href)) href = `https://${href}`;
  try {
    const u = new URL(href);
    const host = u.hostname.replace(/^www\./i, "").toLowerCase();
    if (host !== "linkedin.com" && host !== "linkedin.cn") return null;
    const path = u.pathname.toLowerCase();
    if (!path.includes("/in/")) return null;
    u.hash = "";
    u.search = "";
    return u.toString();
  } catch {
    return null;
  }
}
