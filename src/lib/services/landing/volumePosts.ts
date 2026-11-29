import type { Locale } from "@/components/i18n/LanguageContext";
import { isPrunedBlog } from "@/lib/blog/prune";
import { blogPostPath } from "@/lib/blog/slug";
import { connectDb } from "@/lib/db/connect";
import { BlogPost } from "@/lib/db/models";

export type VolumePostLink = { slug: string; title: string };

/**
 * Keeper volume posts only. Cut translations point at the English keeper
 * (or the Arabic parka test, which is still a keeper).
 * Titles are fallbacks; render time replaces them when the DB has the post.
 */
const EN_VOLUME_POSTS: VolumePostLink[] = [
  { slug: "volume-lashes-edmonton-light-volume-2d-5d-west-edmonton-diwali", title: "Light volume lashes in West Edmonton" },
  { slug: "volume-lash-fill-west-edmonton-no-fall-back-dark-mornings-fill-rhythm", title: "Volume fill rhythm for dark mornings" },
  { slug: "volume-lashes-west-edmonton-diy-clusters-vs-volume-set", title: "DIY clusters vs a volume set" },
  { slug: "volume-lash-cost-edmonton-2026-full-set-fill-prices", title: "Volume lash extensions cost in Edmonton" },
  { slug: "hybrid-lashes-west-edmonton-classic-vs-hybrid-vs-volume-parka-test", title: "Classic vs hybrid vs volume: the parka test" },
];

export const VOLUME_FEATURED_POSTS: Record<Locale, VolumePostLink[]> = {
  en: EN_VOLUME_POSTS,
  es: [
    { slug: "pestanas-de-volumen-edmonton-volumen-ligero-2d-5d-west-edmonton-diwali", title: "Volumen ligero en el oeste de Edmonton" },
    { slug: "volume-lash-cost-edmonton-2026-full-set-fill-prices", title: "Volume lash extensions cost in Edmonton (English)" },
  ],
  tl: [{ slug: "magkano-volume-lashes-edmonton-2026", title: "Magkano ang volume lashes sa Edmonton" }],
  pa: EN_VOLUME_POSTS.map((post) => ({ ...post, title: `${post.title} (English)` })),
  ar: [
    { slug: "رموش-فوليوم-ادمونتون-فوليوم-خفيف-2d-5d-غرب-ادمونتون-ديوالي", title: "فوليوم خفيف في غرب إدمونتون" },
    { slug: "رموش-فوليوم-غرب-ادمونتون-great-gatsby-citadel", title: "رموش فوليوم ناعمة لموسم The Great Gatsby" },
    { slug: "رموش-فوليوم-غرب-ادمونتون-كلستر-منزلي-مقابل-مجموعة-فوليوم", title: "علبة الكلستر ليست خطة للرموش" },
    { slug: "رموش-هايبرد-غرب-ادمونتون-كلاسيك-هايبرد-فوليوم-اختبار-المعطف", title: "كلاسيك أم هايبرد أم فوليوم" },
  ],
};

/** Cost guide. Languages whose translation was cut use the English keeper. */
export const VOLUME_COST_POST: Record<Locale, string> = {
  en: "volume-lash-cost-edmonton-2026-full-set-fill-prices",
  es: "volume-lash-cost-edmonton-2026-full-set-fill-prices",
  tl: "magkano-volume-lashes-edmonton-2026",
  pa: "volume-lash-cost-edmonton-2026-full-set-fill-prices",
  ar: "volume-lash-cost-edmonton-2026-full-set-fill-prices",
};

const EN_PARKA = "hybrid-lashes-west-edmonton-classic-vs-hybrid-vs-volume-parka-test";
const AR_PARKA = "رموش-هايبرد-غرب-ادمونتون-كلاسيك-هايبرد-فوليوم-اختبار-المعطف";

export const VOLUME_PARKA_POST: Record<Locale, string> = {
  en: EN_PARKA,
  es: EN_PARKA,
  tl: EN_PARKA,
  pa: EN_PARKA,
  ar: AR_PARKA,
};

export function volumePostPath(slug: string): string {
  return blogPostPath(slug);
}

/** Swap in live titles for posts that are actually published. Unpublished slugs are dropped. */
export async function resolvePublishedVolumePosts(links: VolumePostLink[]): Promise<VolumePostLink[]> {
  const safe = links.filter((link) => !isPrunedBlog({ slug: link.slug }));
  if (!safe.length) return [];
  try {
    await connectDb();
  } catch {
    return safe;
  }
  const rows = (await BlogPost.find({ status: "published", slug: { $in: safe.map((l) => l.slug) } })
    .select("slug title language")
    .lean()) as Array<{ slug?: string; title?: string; language?: string }>;
  const bySlug = new Map(
    rows
      .filter((row) => !isPrunedBlog({ slug: String(row.slug || ""), language: String(row.language || "") }))
      .map((row) => [String(row.slug), String(row.title || "")])
  );
  if (!bySlug.size) return safe;
  return safe
    .filter((link) => bySlug.has(link.slug))
    .map((link) => ({ slug: link.slug, title: bySlug.get(link.slug) || link.title }));
}
