import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { formatLlmsBlogSection } from "@/lib/llms/content";
import { blogPermanentRedirects, excludePrunedPosts, isPrunedBlog, publicBlogHreflang, redirectForPrunedPost, redirectPathForSlug, rewritePrunedBlogLinks } from "./prune";
import { slugFromBlogLocation } from "./pruneCompile";
import { PRUNE_REDIRECT_BY_SLUG } from "./pruneMap.generated";
import { blogPostPath } from "./slug";
import { ABOUT_MARINELLE_HREF } from "@/lib/nav/aboutLink";
import { siteUrl } from "@/lib/seo";

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let i = 0;
  let field = "";
  let row: string[] = [];
  let inQuotes = false;
  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += c;
      i += 1;
      continue;
    }
    if (c === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (c === ",") {
      row.push(field);
      field = "";
      i += 1;
      continue;
    }
    if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i += 1;
      continue;
    }
    if (c === "\r") {
      i += 1;
      continue;
    }
    field += c;
    i += 1;
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const root = fileURLToPath(new URL("../../../", import.meta.url));
const cutRows = parseCsv(readFileSync(`${root}data/blog-prune/cut.csv`, "utf8")).slice(1).filter((r) => r[0]);
const keepRows = parseCsv(readFileSync(`${root}data/blog-prune/keep.csv`, "utf8")).slice(1).filter((r) => r[0]);
const keepSlugs = new Set(keepRows.map((r) => slugFromBlogLocation(r[0])));

function finalKeeperPath(startSlug: string, bySlug: Map<string, string>): string {
  let path = bySlug.get(startSlug);
  if (!path) throw new Error(`missing ${startSlug}`);
  const seen = new Set<string>([startSlug]);
  for (let hop = 0; hop < 8; hop += 1) {
    if (!path.startsWith("/blog/")) return path;
    const next = slugFromBlogLocation(path);
    if (keepSlugs.has(next)) return blogPostPath(next);
    if (!bySlug.has(next)) throw new Error(`${startSlug} lands on unknown ${next}`);
    if (seen.has(next)) throw new Error(`cycle ${startSlug}`);
    seen.add(next);
    path = bySlug.get(next)!;
  }
  throw new Error(`chain too long ${startSlug}`);
}

describe("blog prune redirects", () => {
  const cutBySlug = new Map(cutRows.map((r) => [slugFromBlogLocation(r[0]), new URL(r[4]).pathname]));
  const rules = blogPermanentRedirects();
  const sourceSlugs = new Set(rules.map((rule) => slugFromBlogLocation(rule.source)));

  it("maps every cut.csv URL to a keeper in one hop", () => {
    assert.equal(cutRows.length, 381);
    assert.equal(keepRows.length, 61);
    assert.equal(Object.keys(PRUNE_REDIRECT_BY_SLUG).length, 381);

    for (const [slug] of cutBySlug) {
      const expected = finalKeeperPath(slug, cutBySlug);
      const actual = PRUNE_REDIRECT_BY_SLUG[slug];
      assert.equal(actual, expected, slug);
      const destSlug = slugFromBlogLocation(actual);
      assert.equal(keepSlugs.has(destSlug), true, `${slug} -> ${actual}`);
      assert.equal(sourceSlugs.has(destSlug), false, `${actual} is also redirected`);
      assert.equal(isPrunedBlog({ slug, language: "en" }), true);
      assert.equal(redirectPathForSlug(slug), actual);
    }
  });

  it("keeps keeper URLs off the redirect list so they stay the 200 page", () => {
    for (const slug of keepSlugs) {
      assert.equal(isPrunedBlog({ slug, language: "en" }), false, slug);
      assert.equal(redirectPathForSlug(slug), null, slug);
      assert.equal(sourceSlugs.has(slug), false, slug);
    }
    const sample = "classic-lash-fill-west-edmonton-fall-shed-november";
    const alternates = publicBlogHreflang([
      { language: "en", slug: sample },
      { language: "es", slug: "relleno-pestanas-clasicas-west-edmonton-caida-de-otono" },
      { language: "pa", slug: "west-edmonton-classic-lash-fill-patjhad-november" },
      { language: "tl", slug: "classic-lash-fill-west-edmonton-fall-shed-nobyembre" },
    ]);
    assert.equal(alternates["en-CA"], `${siteUrl}/blog/${sample}`);
    assert.equal(alternates["x-default"], alternates["en-CA"]);
    assert.equal(alternates.es, undefined);
    assert.equal(alternates.pa, undefined);
    assert.equal(alternates.tl, undefined);
  });

  it("retargets Halloween leftovers and never chains", () => {
    const bySource = new Map(rules.map((rule) => [rule.source, rule.destination]));
    const fallShed = "/blog/classic-lash-fill-west-edmonton-fall-shed-november";
    assert.equal(
      bySource.get("/blog/%D8%AA%D8%B9%D8%A8%D8%A6%D8%A9-%D8%B1%D9%85%D9%88%D8%B4-%D9%83%D9%84%D8%A7%D8%B3%D9%8A%D9%83-%D8%A7%D8%AF%D9%85%D9%88%D9%86%D8%AA%D9%88%D9%86-%D9%82%D8%A8%D9%84-%D8%A7%D9%84%D9%87%D8%A7%D9%84%D9%88%D9%8A%D9%86"),
      fallShed
    );
    assert.equal(
      bySource.get("/blog/deep-cleansing-facial-edmonton-post-halloween-skin-reset"),
      "/blog/deep-cleansing-facial-edmonton-slugging-season-clogged-pores"
    );
    assert.equal(
      bySource.get("/blog/deep-cleansing-facial-edmonton-pagkatapos-ng-halloween"),
      "/blog/deep-cleansing-facial-edmonton-vaseline-slugging-baradong-pores"
    );
    for (const rule of rules) {
      assert.equal(rule.statusCode, 301);
      const destSlug = slugFromBlogLocation(rule.destination);
      if (!destSlug) continue;
      assert.equal(sourceSlugs.has(destSlug), false, rule.destination);
      assert.equal(keepSlugs.has(destSlug), true, rule.destination);
    }
  });

  it("hides cut and Punjabi posts from sitemap and llms inputs", () => {
    const rows = [
      ...[...keepSlugs].slice(0, 3).map((slug) => ({ slug, language: "en", title: slug, excerpt: "keep", translationGroupId: slug })),
      ...[...cutBySlug.keys()].slice(0, 5).map((slug) => ({ slug, language: "es", title: `cut ${slug}`, excerpt: "cut", translationGroupId: slug })),
      { slug: "future-punjabi-hydro", language: "pa", title: "Future Punjabi hydro", excerpt: "pa", translationGroupId: "future" },
    ];
    const visible = excludePrunedPosts(rows);
    assert.deepEqual(visible.map((row) => row.slug), [...keepSlugs].slice(0, 3));
    const llms = formatLlmsBlogSection(rows, true);
    assert.match(llms, new RegExp([...keepSlugs][0].slice(0, 24)));
    assert.doesNotMatch(llms, /Future Punjabi hydro/);
    assert.doesNotMatch(llms, /cut /);
    assert.equal(llms.includes("## Blog — ਪੰਜਾਬੀ"), false);
  });

  it("redirects a future Punjabi post even when its slug is not on the cut list", () => {
    const english = "volume-lash-cost-edmonton-2026-full-set-fill-prices";
    assert.equal(
      redirectForPrunedPost({
        slug: "future-punjabi-hydro",
        language: "pa",
        translations: [
          { language: "pa", slug: "future-punjabi-hydro" },
          { language: "en", slug: english },
        ],
      }),
      blogPostPath(english)
    );
    assert.equal(redirectForPrunedPost({ slug: "future-punjabi-hydro", language: "pa" }), "/blog");
    assert.equal(isPrunedBlog({ slug: "future-punjabi-hydro", language: "pa" }), true);
  });

  it("rewrites in-body links that point at a cut post", () => {
    const cutSlug = [...cutBySlug.keys()][0];
    const html = rewritePrunedBlogLinks(`<p><a href="/blog/${cutSlug}">read</a></p>`);
    assert.match(html, new RegExp(`href="${PRUNE_REDIRECT_BY_SLUG[cutSlug].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.equal(html.includes(`/blog/${cutSlug}`), false);
  });

  it("links Marinelle from the nav, the footer, and the sitemap", () => {
    assert.equal(ABOUT_MARINELLE_HREF, "/about/marinelle");
    const footer = readFileSync(`${root}src/components/public/SiteFooter.tsx`, "utf8");
    const menu = readFileSync(`${root}src/components/public/MegaMenu.tsx`, "utf8");
    const sitemap = readFileSync(`${root}src/app/sitemap.ts`, "utf8");
    assert.match(footer, /ABOUT_MARINELLE_HREF/);
    assert.match(menu, /ABOUT_MARINELLE_HREF/);
    assert.match(sitemap, /\/about\/marinelle/);
  });
});
