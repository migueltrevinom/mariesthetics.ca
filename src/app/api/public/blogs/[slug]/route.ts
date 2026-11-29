import { NextResponse } from "next/server";
import { BlogRepository } from "@/app/api/admin/blogs/repositories/blog.repository";
import { excludePrunedPosts, redirectForPrunedPost, redirectPathForSlug } from "@/lib/blog/prune";
import { serializeBlogPost } from "@/lib/blog/serialize";
import { resolveBlogPromo } from "@/lib/blog/resolvePromo";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const known = redirectPathForSlug(slug);
    if (known) return NextResponse.redirect(new URL(known, siteUrl), 301);
    const post = await BlogRepository.findBySlug(slug);
    const translationGroupId = post ? String(post.translationGroupId || post._id) : "";
    const siblings = translationGroupId
      ? await BlogRepository.findByTranslationGroupId(translationGroupId, { status: "published" })
      : [];
    const destination = redirectForPrunedPost({
      slug,
      language: post ? String(post.language || "") : undefined,
      translations: siblings.map((s: { language?: string; slug?: string }) => ({
        language: String(s.language || ""),
        slug: String(s.slug || ""),
      })),
    });
    if (destination) {
      return NextResponse.redirect(new URL(destination, siteUrl), 301);
    }
    if (!post || post.status !== "published") {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }
    const publicSiblings = excludePrunedPosts(
      siblings.map((s: { language?: string; slug?: string; title?: string; status?: string; _id?: unknown }) => ({
        _id: String(s._id),
        language: String(s.language || ""),
        slug: String(s.slug || ""),
        title: s.title,
        status: s.status,
      }))
    );

    // Increment click / view count asynchronously
    void BlogRepository.incrementViews(slug).catch((e) =>
      console.error("[Blog View Increment Error]:", e.message)
    );

    const serialized = serializeBlogPost(post as Record<string, unknown>);
    const serviceIds = serialized.serviceIds;
    const resolvedPromo = await resolveBlogPromo({
      promoConfig: serialized.promoConfig,
      serviceIds,
      language: serialized.language,
    });

    return NextResponse.json({
      success: true,
      post: { ...serialized, resolvedPromo },
      translations: publicSiblings,
    });
  } catch (err: any) {
    console.error("[Public Blog Post API Error]:", err.message);
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 });
  }
}
