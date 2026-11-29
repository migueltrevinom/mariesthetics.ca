import { BLOG_CLEANUP_REDIRECTS } from "./cleanupRedirects";
import { PRUNE_REDIRECT_BY_SLUG } from "./pruneMap.generated";
import { blogPostPath, normalizeBlogSlugForLookup } from "./slug";

function slugFromBlogPath(path: string): string {
  const bare = path.split("?")[0]?.split("#")[0] || "";
  if (!bare.startsWith("/blog/")) return "";
  return normalizeBlogSlugForLookup(bare.slice("/blog/".length).replace(/\/$/, ""));
}

const CLEANUP_DESTINATION_BY_SLUG = new Map<string, string>();
for (const rule of BLOG_CLEANUP_REDIRECTS) {
  const slug = slugFromBlogPath(rule.source);
  if (slug) CLEANUP_DESTINATION_BY_SLUG.set(slug, rule.destination);
}

/** A published cut slug, a Halloween leftover, or any Punjabi post. */
export function isPrunedBlog(input: { slug?: string; language?: string }): boolean {
  if (input.language === "pa") return true;
  const slug = input.slug ? normalizeBlogSlugForLookup(input.slug) : "";
  if (!slug) return false;
  return Object.prototype.hasOwnProperty.call(PRUNE_REDIRECT_BY_SLUG, slug) || CLEANUP_DESTINATION_BY_SLUG.has(slug);
}

/** Final public path for a known cut or Halloween slug. Null when the slug is not on the list. */
export function redirectPathForSlug(raw: string): string | null {
  const slug = normalizeBlogSlugForLookup(raw.replace(/\/+$/, ""));
  if (!slug) return null;
  if (Object.prototype.hasOwnProperty.call(PRUNE_REDIRECT_BY_SLUG, slug)) {
    return PRUNE_REDIRECT_BY_SLUG[slug];
  }
  const cleanup = CLEANUP_DESTINATION_BY_SLUG.get(slug);
  if (!cleanup) return null;
  return finalBlogDestination(cleanup);
}

/** If `path` is itself a cut post, return that post's keeper. Otherwise return the path. */
export function finalBlogDestination(path: string): string {
  if (!path.startsWith("/blog/")) return path;
  const slug = slugFromBlogPath(path);
  if (slug && Object.prototype.hasOwnProperty.call(PRUNE_REDIRECT_BY_SLUG, slug)) {
    return PRUNE_REDIRECT_BY_SLUG[slug];
  }
  return slug ? blogPostPath(slug) : path;
}

/**
 * Where a pruned request should land.
 * Known slugs use the checked-in map. A future Punjabi post uses its English
 * sibling when that sibling is still public, otherwise the blog index.
 */
export function redirectForPrunedPost(input: {
  slug: string;
  language?: string;
  translations?: Array<{ language: string; slug: string }>;
}): string | null {
  const direct = redirectPathForSlug(input.slug);
  if (direct) return direct;
  if (!isPrunedBlog(input)) return null;
  const english = input.translations?.find((t) => t.language === "en" && t.slug && !isPrunedBlog(t));
  if (english) return blogPostPath(english.slug);
  return "/blog";
}

export function excludePrunedPosts<T extends { slug?: string; language?: string }>(rows: T[]): T[] {
  return rows.filter((row) => !isPrunedBlog(row));
}

export type BlogPermanentRedirect = {
  source: string;
  destination: string;
  statusCode: 301;
};

/** Every public 301: Halloween leftovers plus the approved cut list, each in one hop. */
export function blogPermanentRedirects(): BlogPermanentRedirect[] {
  const bySlug = new Map<string, BlogPermanentRedirect>();
  for (const rule of BLOG_CLEANUP_REDIRECTS) {
    const slug = slugFromBlogPath(rule.source);
    if (!slug) continue;
    bySlug.set(slug, {
      source: rule.source,
      destination: finalBlogDestination(rule.destination),
      statusCode: 301,
    });
  }
  for (const [slug, destination] of Object.entries(PRUNE_REDIRECT_BY_SLUG)) {
    bySlug.set(slug, {
      source: blogPostPath(slug),
      destination,
      statusCode: 301,
    });
  }
  return [...bySlug.values()];
}
