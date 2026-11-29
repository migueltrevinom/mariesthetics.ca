import { buildBlogHreflangAlternates, type BlogTranslationLink } from "./locales";
import { siteUrl } from "@/lib/seo";
import { excludePrunedPosts, redirectPathForSlug } from "./pruneRedirects";

export {
  blogPermanentRedirects,
  excludePrunedPosts,
  finalBlogDestination,
  isPrunedBlog,
  redirectForPrunedPost,
  redirectPathForSlug,
} from "./pruneRedirects";
export type { BlogPermanentRedirect } from "./pruneRedirects";

export function publicBlogHreflang(translations: BlogTranslationLink[]): Record<string, string> {
  return buildBlogHreflangAlternates(excludePrunedPosts(translations));
}

/** Rewrite in-body /blog links that point at a pruned post so the href is the keeper. */
export function rewritePrunedBlogLinks(html: string): string {
  return html.replace(/href=(["'])([^"']+)\1/gi, (full, quote: string, href: string) => {
    const next = publicHref(href);
    if (!next || next === href) return full;
    return `href=${quote}${next}${quote}`;
  });
}

function publicHref(href: string): string | null {
  let path = href.trim();
  let suffix = "";
  const hash = path.indexOf("#");
  if (hash >= 0) {
    suffix = path.slice(hash) + suffix;
    path = path.slice(0, hash);
  }
  const query = path.indexOf("?");
  if (query >= 0) {
    suffix = path.slice(query) + suffix;
    path = path.slice(0, query);
  }

  const hosts = [siteUrl, "https://mariesthetics.ca", "https://www.mariesthetics.ca"];
  for (const host of hosts) {
    if (path.startsWith(host)) {
      path = path.slice(host.length) || "/";
      break;
    }
  }
  if (/^https?:\/\//i.test(path)) return null;
  if (!path.startsWith("/blog/")) return null;
  const dest = redirectPathForSlug(path.slice("/blog/".length));
  if (!dest) return null;
  return dest + suffix;
}
