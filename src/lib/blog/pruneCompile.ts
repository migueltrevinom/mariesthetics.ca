import { blogPostPath, normalizeBlogSlugForLookup } from "./slug";

export type CutRedirectRow = {
  slug: string;
  targetPath: string;
};

/** Blog path or absolute URL → normalized slug. Non-blog paths return "". */
export function slugFromBlogLocation(urlOrPath: string): string {
  let path = urlOrPath.trim();
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) {
    try {
      path = new URL(path).pathname;
    } catch {
      return "";
    }
  }
  const hash = path.indexOf("#");
  if (hash >= 0) path = path.slice(0, hash);
  const query = path.indexOf("?");
  if (query >= 0) path = path.slice(0, query);
  if (!path.startsWith("/blog/")) return "";
  return normalizeBlogSlugForLookup(path.slice("/blog/".length).replace(/\/$/, ""));
}

/**
 * One hop from each cut slug to a URL that is not itself cut.
 * Blog targets are re-encoded with the same helper the site uses for links.
 */
export function compileCutRedirects(rows: CutRedirectRow[]): Record<string, string> {
  const bySlug = new Map<string, string>();
  for (const row of rows) {
    if (!row.slug) continue;
    bySlug.set(row.slug, row.targetPath);
  }

  const out: Record<string, string> = {};
  for (const slug of bySlug.keys()) {
    out[slug] = resolveFinal(slug, bySlug);
  }
  return out;
}

function resolveFinal(start: string, bySlug: Map<string, string>): string {
  let path = bySlug.get(start);
  if (!path) throw new Error(`Missing redirect for ${start}`);
  const seen = new Set<string>([start]);

  for (let hop = 0; hop < 8; hop += 1) {
    if (!path.startsWith("/blog/")) return path;
    const next = slugFromBlogLocation(path);
    if (!next) throw new Error(`Unreadable blog target for ${start}: ${path}`);
    if (!bySlug.has(next)) return blogPostPath(next);
    if (seen.has(next)) throw new Error(`Redirect cycle at ${start}`);
    seen.add(next);
    path = bySlug.get(next)!;
  }

  throw new Error(`Redirect chain too long for ${start}`);
}
