import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const instant = false;
import {
  BlogArticleView,
  type TocHeading,
} from "@/components/public/BlogArticleView";
import {
  getAdjacentBlogs,
  getPublishedBlogBySlug,
} from "@/lib/repositories/blogs";

function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  for (const line of markdown.split("\n")) {
    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/`/g, "").trim();
    const id = text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    headings.push({ id, text, level });
  }
  return headings;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug).catch(() => null);
  if (!post) {
    return { title: "Article Not Found — Dasun.dev" };
  }
  return {
    title: post.seoTitle ?? `${post.title} — Dasun.dev`,
    description: post.seoDescription ?? post.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedBlogBySlug(slug).catch(() => null);
  if (!post) {
    notFound();
  }

  const adjacent = await getAdjacentBlogs(post.publishedAt, post.id).catch(
    () => ({ prev: null, next: null })
  );

  const headings = extractHeadings(post.content);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt?.toISOString(),
    author: { "@type": "Person", name: "Dasun" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BlogArticleView
        title={post.title}
        excerpt={post.excerpt}
        content={post.content}
        categoryName={post.category.name}
        coverUrl={post.coverMedia?.url ?? null}
        coverAlt={post.coverMedia?.alt ?? null}
        readingMinutes={post.readingMinutes}
        publishedAt={post.publishedAt ? post.publishedAt.toISOString() : null}
        tags={post.tags.map((t) => t.tag)}
        headings={headings}
        prev={adjacent.prev}
        next={adjacent.next}
      />
    </>
  );
}
