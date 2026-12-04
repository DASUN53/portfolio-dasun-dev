import { BlogsManager } from "@/components/admin/BlogsManager";

export const instant = false;
import { db } from "@/lib/db";

export default async function AdminBlogsPage() {
  const [posts, categories] = await Promise.all([
    db.blogPost.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        category: true,
        coverMedia: true,
        tags: { include: { tag: true } },
      },
    }),
    db.blogCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Blogs
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Write, preview, and publish markdown articles with cover photos and
          SEO metadata.
        </p>
      </div>
      <BlogsManager
        categories={categories}
        posts={posts.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          content: p.content,
          categoryId: p.categoryId,
          categoryName: p.category.name,
          coverMediaId: p.coverMediaId,
          coverUrl: p.coverMedia?.url ?? null,
          status: p.status,
          featured: p.featured,
          readingMinutes: p.readingMinutes,
          seoTitle: p.seoTitle,
          seoDescription: p.seoDescription,
          tags: p.tags.map((t) => t.tag.name),
          updatedAt: p.updatedAt.toISOString(),
        }))}
      />
    </div>
  );
}
