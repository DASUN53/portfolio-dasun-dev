"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, Chip, SearchInput } from "@/components/ui";
import type { BlogSummaryItem } from "@/components/sections/BlogsSection";
import { cn } from "@/lib/utils";

interface BlogsCatalogProps {
  initialPosts: BlogSummaryItem[];
  categories: Array<{ id: string; name: string; slug: string }>;
  tags: Array<{ id: string; name: string; slug: string }>;
}

function formatMonthYear(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d
    .toLocaleDateString("en-US", { month: "short", year: "numeric" })
    .toUpperCase();
}

export function BlogsCatalog({
  initialPosts,
  categories,
  tags,
}: BlogsCatalogProps) {
  const [posts, setPosts] = React.useState<BlogSummaryItem[]>(initialPosts);
  const [search, setSearch] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState("all");
  const [selectedTag, setSelectedTag] = React.useState("all");
  const [loading, setLoading] = React.useState(false);

  const fetchFiltered = React.useCallback(
    async (q: string, cat: string, tag: string) => {
      // If everything is default, use initialPosts immediately
      if (!q.trim() && cat === "all" && tag === "all") {
        setPosts(initialPosts);
        return;
      }

      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("search", q.trim());
        if (cat !== "all") params.set("category", cat);
        if (tag !== "all") params.set("tag", tag);

        const res = await fetch(`/api/blogs?${params.toString()}`);
        if (res.ok) {
          const json = (await res.json()) as {
            ok: boolean;
            data?: {
              items: Array<{
                id: string;
                slug: string;
                title: string;
                excerpt: string;
                readingMinutes: number;
                publishedAt: string | null;
                featured: boolean;
                category: { name: string; slug: string };
                coverMedia: { url: string; alt: string | null } | null;
                tags: Array<{ tag: { name: string; slug: string } }>;
              }>;
            };
          };
          if (json.ok && json.data) {
            setPosts(
              json.data.items.map((item) => ({
                id: item.id,
                slug: item.slug,
                title: item.title,
                excerpt: item.excerpt,
                categoryName: item.category.name,
                categorySlug: item.category.slug,
                coverUrl: item.coverMedia?.url ?? null,
                coverAlt: item.coverMedia?.alt ?? null,
                readingMinutes: item.readingMinutes,
                publishedAt: item.publishedAt,
                featured: item.featured,
                tags: item.tags.map((t) => t.tag),
              }))
            );
            return;
          }
        }
      } catch {
        // Fallback to client filtering if DB isn't ready
        const lower = q.trim().toLowerCase();
        setPosts(
          initialPosts.filter((p) => {
            if (cat !== "all" && p.categorySlug !== cat) return false;
            if (tag !== "all" && !p.tags.some((t) => t.slug === tag))
              return false;
            if (!lower) return true;
            return (
              p.title.toLowerCase().includes(lower) ||
              p.excerpt.toLowerCase().includes(lower)
            );
          })
        );
      } finally {
        setLoading(false);
      }
    },
    [initialPosts]
  );

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchFiltered(search, selectedCategory, selectedTag);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [search, selectedCategory, selectedTag, fetchFiltered]);

  return (
    <div className="mt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              selectedCategory === "all"
                ? "border-silver-btn bg-silver-btn text-[#090909]"
                : "border-border-strong bg-surface text-text-2 hover:text-text"
            )}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                selectedCategory === cat.slug
                  ? "border-silver-btn bg-silver-btn text-[#090909]"
                  : "border-border-strong bg-surface text-text-2 hover:text-text"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search articles..."
          className="w-full sm:w-64"
        />
      </div>

      {tags.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-text-2">
            Tags:
          </span>
          <button
            type="button"
            onClick={() => setSelectedTag("all")}
            className="cursor-pointer"
          >
            <Chip active={selectedTag === "all"}>All</Chip>
          </button>
          {tags.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTag(t.slug)}
              className="cursor-pointer"
            >
              <Chip active={selectedTag === t.slug}>{t.name}</Chip>
            </button>
          ))}
        </div>
      ) : null}

      <div
        className={cn(
          "mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 transition-opacity",
          loading && "opacity-70"
        )}
      >
        {posts.length > 0 ? (
          posts.map((post) => (
            <Link key={post.id} href={`/blogs/${post.slug}`} className="group block">
              <Card interactive className="flex h-full flex-col justify-between p-5">
                <div>
                  <div className="relative mb-4 aspect-[16/9] w-full overflow-hidden rounded-lg border border-border bg-surface-2">
                    {post.coverUrl ? (
                      <Image
                        src={post.coverUrl}
                        alt={post.coverAlt ?? post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 340px"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-mono text-[11px] text-text-muted">
                        {post.categoryName}
                      </div>
                    )}
                  </div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-silver">
                    {post.categoryName}
                  </p>
                  <h2 className="mt-2 text-lg font-semibold text-text group-hover:text-silver">
                    {post.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-sm text-text-2">
                    {post.excerpt}
                  </p>
                </div>
                <p className="mt-5 font-mono text-xs text-text-2">
                  {formatMonthYear(post.publishedAt)} · {post.readingMinutes} min read
                </p>
              </Card>
            </Link>
          ))
        ) : (
          <div className="col-span-full rounded-xl border border-border-strong bg-surface p-12 text-center text-sm text-text-2">
            No articles match your search or filters.
          </div>
        )}
      </div>
    </div>
  );
}
