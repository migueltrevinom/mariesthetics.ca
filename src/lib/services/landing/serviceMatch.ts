/**
 * Stable service identity for single-service landing pages.
 *
 * The admin service editor can clear a service's slug, and Marinelle renames services
 * and changes durations on the live menu. A landing page must never lose its service
 * because of that, so a row matches when ANY of these hold:
 *   1. its Mongo id is one of the known ids (survives renames and slug edits),
 *   2. its slug is one of the known slugs (when the slug is set),
 *   3. its normalized name is one of the known names (survives a re-created row).
 */

export type ServiceIdentity = {
  ids?: string[];
  slugs?: string[];
  names?: string[];
  /** Optional category guard for slug/name matches, e.g. "facials". Id matches ignore it. */
  category?: string;
};

export type IdentityRow = {
  _id?: string;
  name?: string;
  slug?: string;
  category?: string;
};

/** "Soft Powder Brows" → "softpowderbrows", "Anti-aging Facial" → "antiagingfacial". */
export function normalizeServiceName(value: string | undefined): string {
  return (value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

export function matchesServiceIdentity(row: IdentityRow, identity: ServiceIdentity): boolean {
  // A known id always wins, even if the service was moved to another category.
  if (row._id && identity.ids?.includes(String(row._id))) return true;
  if (identity.category && row.category && row.category !== identity.category) return false;
  const slug = (row.slug || "").trim().toLowerCase();
  if (slug && identity.slugs?.some((s) => s.toLowerCase() === slug)) return true;
  const name = normalizeServiceName(row.name);
  if (name && identity.names?.some((n) => normalizeServiceName(n) === name)) return true;
  return false;
}

/** Hero row: preferred slug, then a known id, then the first row. */
export function pickHeroService<T extends IdentityRow>(
  rows: T[],
  heroServiceSlug: string,
  identity?: ServiceIdentity
): T | undefined {
  return (
    rows.find((row) => !!row.slug && row.slug === heroServiceSlug) ||
    (identity?.ids?.length ? rows.find((row) => !!row._id && identity.ids!.includes(String(row._id))) : undefined) ||
    rows[0]
  );
}
