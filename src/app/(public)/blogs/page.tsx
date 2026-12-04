import type { Metadata } from "next";
import Link from "next/link";
import { unstable_cache } from "next/cache";
import { ArrowLeft } from "lucide-react";
import { BlogsCatalog } from "@/components/public/BlogsCatalog";
import type { BlogSummaryItem } from "@/components/sections/BlogsSection";
import { SectionHeading } from "@/components/ui";
import {
  listBlogCategoriesAndTags,
  listPublicBlogs,
} from "@/lib/repositories/blogs";
import { CACHE_TAGS } from "@/lib/services/cache";

export const metadata: Metadata = {
  title: "Blogs — Dasun.dev",
  description:
    "Technical articles on DevOps, Cloud, CI/CD, Docker, PostgreSQL, and software engineering.",
};

const getCachedBlogList = unstable_cache(
  async () => listPublicBlogs({ pageSize: 24 }),
  ["all-public-blogs"],
  { tags: [CACHE_TAGS.blogs], revalidate: 60 }
);

const getCachedBlogMeta = unstable_cache(
  async () => listBlogCategoriesAndTags(),
  ["blog-categories-tags"],
  { tags: [CACHE_TAGS.blogs], revalidate: 60 }
);

export default async function BlogsPage() {
  let posts: BlogSummaryItem[] = [];
  let categories: Array<{ id: string; name: string; slug: string }> = [];
  let tags: Array<{ id: string; name: string; slug: string }> = [];

  try {
    const [listRes, metaRes] = await Promise.all([
      getCachedBlogList(),
      getCachedBlogMeta(),
    ]);
    posts = listRes.items.map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      excerpt: item.excerpt,
      categoryName: item.category.name,
      categorySlug: item.category.slug,
      coverUrl: item.coverMedia?.url ?? null,
      coverAlt: item.coverMedia?.alt ?? null,
      readingMinutes: item.readingMinutes,
      publishedAt: item.publishedAt ? item.publishedAt.toISOString() : null,
      featured: item.featured,
      tags: item.tags.map((t) => ({ name: t.tag.name, slug: t.tag.slug })),
    }));
    categories = metaRes.categories;
    tags = metaRes.tags;
  } catch {
    posts = [];
  }

  return (
    <div className="mx-auto max-w-5xl px-6 pt-32 pb-24">
      <Link
        href="/#blogs"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-text-2 hover:text-text"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to home</span>
      </Link>

      <div className="mt-6">
        <SectionHeading
          align="left"
          tag="writing"
          title="Blogs"
          subtitle="Notes on DevOps, cloud infrastructure, CI/CD pipelines, and full-stack engineering."
        />
      </div>

      <BlogsCatalog
        initialPosts={posts}
        categories={categories}
        tags={tags}
      />
    </div>
  );
}
