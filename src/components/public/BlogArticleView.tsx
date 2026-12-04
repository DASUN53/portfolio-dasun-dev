"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Share2 } from "lucide-react";
import { Chip } from "@/components/ui";
import { MarkdownContent } from "@/components/ui/MarkdownContent";

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogArticleViewProps {
  title: string;
  excerpt: string;
  content: string;
  categoryName: string;
  coverUrl: string | null;
  coverAlt: string | null;
  readingMinutes: number;
  publishedAt: string | null;
  tags: Array<{ id: string; name: string; slug: string }>;
  headings: TocHeading[];
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}

export function BlogArticleView({
  title,
  excerpt,
  content,
  categoryName,
  coverUrl,
  coverAlt,
  readingMinutes,
  publishedAt,
  tags,
  headings,
  prev,
  next,
}: BlogArticleViewProps) {
  const prefersReduced = useReducedMotion();
  const articleRef = React.useRef<HTMLElement | null>(null);
  const [copiedUrl, setCopiedUrl] = React.useState(false);

  const { scrollYProgress } = useScroll({
    target: articleRef,
    offset: ["start start", "end end"],
  });
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
  });

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1800);
  };

  const dateStr = publishedAt
    ? new Date(publishedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <article ref={articleRef} className="relative mx-auto max-w-5xl px-6 pt-32 pb-24">
      {/* Article reading-progress bar */}
      {!prefersReduced ? (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-silver"
        />
      ) : null}

      <Link
        href="/blogs"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-text-2 hover:text-text"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>All articles</span>
      </Link>

      <header className="mt-6 max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
          {categoryName}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-text sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-text-2 sm:text-lg">
          {excerpt}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
          <div className="font-mono text-xs text-text-2">
            {dateStr ? `${dateStr} · ` : ""}
            {readingMinutes} min read
          </div>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3.5 py-1.5 font-mono text-xs text-text-2 transition-colors hover:border-silver/60 hover:text-text cursor-pointer"
          >
            {copiedUrl ? (
              <>
                <Check className="h-3.5 w-3.5 text-silver" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Share link</span>
              </>
            )}
          </button>
        </div>
      </header>

      {coverUrl ? (
        <div className="relative mt-8 aspect-[16/9] max-w-3xl overflow-hidden rounded-xl border border-border-strong bg-surface">
          <Image
            src={coverUrl}
            alt={coverAlt ?? title}
            fill
            sizes="(max-width: 1024px) 100vw, 768px"
            className="object-cover"
            priority
          />
        </div>
      ) : null}

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8 max-w-[680px]">
          <MarkdownContent content={content} />

          {tags.length > 0 ? (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-6">
              {tags.map((t) => (
                <Chip key={t.id} subtle>
                  #{t.name}
                </Chip>
              ))}
            </div>
          ) : null}

          {(prev || next) && (
            <nav
              aria-label="Article navigation"
              className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8 font-mono text-xs"
            >
              {prev ? (
                <Link
                  href={`/blogs/${prev.slug}`}
                  className="inline-flex items-center gap-2 text-text-2 hover:text-text"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{prev.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link
                  href={`/blogs/${next.slug}`}
                  className="inline-flex items-center gap-2 text-text-2 hover:text-text"
                >
                  <span>{next.title}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </div>

        {/* Sticky Table of Contents (Desktop) */}
        {headings.length > 0 ? (
          <aside className="hidden lg:block lg:col-span-4">
            <div className="sticky top-28 rounded-xl border border-border-strong bg-surface p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-silver">
                On this page
              </p>
              <ul className="mt-3 flex flex-col gap-2 text-xs text-text-2">
                {headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                    <span className="block truncate">{h.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        ) : null}
      </div>
    </article>
  );
}
