import { cache } from "react";
import { connectDb } from "@/lib/db/connect";
import { BlogPost, Service, ServiceImage } from "@/lib/db/models";
import type { LandingDefinition, LandingMatch } from "./types";
import { excludePrunedPosts } from "@/lib/blog/prune";
import { blogPostPath } from "@/lib/blog/slug";
import { previewServicesForLanding, SERVICE_LANDING_DEV_PREVIEW } from "./previewServices";
import { isHydraFacial } from "./hydraMatch";
import { isVolumeLash } from "./volumeMatch";
import { isWestLashService } from "./westLashMatch";
import { matchesServiceIdentity, pickHeroService } from "./serviceMatch";

export type LandingServiceRow = {
  _id: string;
  name: string;
  description: string;
  slug: string;
  durationMin: number;
  priceCents: number;
  depositCents: number;
  category: string;
  photos: string[];
  nameTranslations?: Record<string, string>;
  descriptionTranslations?: Record<string, string>;
};

export type RelatedBlogPost = {
  title: string;
  slug: string;
  excerpt: string;
};

export function matchesService(row: LandingServiceRow, match: LandingMatch): boolean {
  if (match.type === "category") {
    return row.category === match.category;
  }
  if (match.type === "volumeLashes") {
    return isVolumeLash(row);
  }
  if (match.type === "hybridOrVolumeLashes") {
    return isWestLashService(row);
  }
  if (match.type === "hydraFacial") {
    return isHydraFacial(row);
  }
  return matchesServiceIdentity(row, match);
}

export const loadServicesForLanding = cache(
  async (definition: LandingDefinition): Promise<LandingServiceRow[]> => {
    try {
      await connectDb();
    } catch {
      if (SERVICE_LANDING_DEV_PREVIEW) return previewServicesForLanding(definition);
      return [];
    }

    // ⚡ Bolt Optimization: Filter services by category or slugs directly at the DB query level,
    // project only required fields, and restrict ServiceImage query to matching service IDs.
    // Also wrapped in React cache() to deduplicate requests across generateMetadata and Page components.
    const queryFilter: Record<string, unknown> = { active: true };
    if (definition.match.type === "category") {
      queryFilter.category = definition.match.category;
    } else if (definition.match.type === "serviceSlugs") {
      queryFilter.slug = { $in: definition.match.slugs };
    }

    const services = await Service.find(queryFilter)
      .select(
        "name description slug durationMin priceCents depositCents category photos nameTranslations descriptionTranslations"
      )
      .sort({ sortOrder: 1 })
      .lean();

    if (!services.length) {
      if (SERVICE_LANDING_DEV_PREVIEW) return previewServicesForLanding(definition);
      return [];
    }

    const matchedIds = services.map((s) => s._id);

    const imageMap = new Map<string, string[]>();
    try {
      const images = await ServiceImage.find({
        serviceId: { $in: matchedIds },
        isPrivate: false,
      })
        .select("serviceId url")
        .lean();
      for (const img of images as Array<{ serviceId: unknown; url?: string }>) {
        const id = String(img.serviceId);
        if (!imageMap.has(id)) imageMap.set(id, []);
        if (img.url) imageMap.get(id)!.push(img.url);
      }
    } catch {
      // optional
    }

    const rows: LandingServiceRow[] = [];
    for (const s of services) {
      const slug = String(s.slug || "");
      const row: LandingServiceRow = {
        _id: String(s._id),
        name: String(s.name),
        description: String(s.description ?? ""),
        slug,
        durationMin: Number(s.durationMin),
        priceCents: Number(s.priceCents),
        depositCents: Number(s.depositCents),
        category: String(s.category ?? "general"),
        photos:
          Array.isArray(s.photos) && s.photos.length > 0
            ? s.photos.map(String)
            : imageMap.get(String(s._id)) || [],
        nameTranslations: s.nameTranslations as Record<string, string> | undefined,
        descriptionTranslations: s.descriptionTranslations as Record<string, string> | undefined,
      };
      if (matchesService(row, definition.match)) {
        rows.push(row);
      }
    }
    if (!rows.length && SERVICE_LANDING_DEV_PREVIEW) {
      return previewServicesForLanding(definition);
    }
    return rows;
  }
);

export async function loadRelatedBlogPosts(
  serviceIds: string[],
  language: string = "en",
  limit = 3
): Promise<RelatedBlogPost[]> {
  if (!serviceIds.length) return [];
  try {
    await connectDb();
  } catch {
    return [];
  }
  // Punjabi blog posts are all pruned. Service pages in Punjabi link the English keepers.
  const languageQuery = language === "pa" ? "en" : language;
  const posts = await BlogPost.find({
    status: "published",
    serviceIds: { $in: serviceIds },
    language: languageQuery,
  })
    .sort({ publishedAt: -1 })
    .limit(40)
    .select("title slug excerpt language")
    .lean();

  return excludePrunedPosts(
    posts.map((p) => ({
      title: String(p.title),
      slug: String(p.slug),
      excerpt: String(p.excerpt ?? ""),
      language: String(p.language ?? languageQuery),
    }))
  )
    .slice(0, limit)
    .map(({ title, slug, excerpt }) => ({ title, slug, excerpt }));
}

export function primaryLandingImage(
  services: LandingServiceRow[],
  heroServiceSlug: string
): string | undefined {
  const hero = pickHeroService(services, heroServiceSlug);
  const photo = hero?.photos?.[0];
  if (!photo) return `/images/services/${heroServiceSlug}.jpg`;
  return photo;
}

export function relatedBlogPath(slug: string): string {
  return blogPostPath(slug);
}
