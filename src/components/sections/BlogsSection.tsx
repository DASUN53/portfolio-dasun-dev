"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Card, SectionHeading } from "@/components/ui";

export interface BlogSummaryItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  categoryName: string;
  categorySlug: string;
  coverUrl: string | null;
  coverAlt: string | null;
  readingMinutes: number;
  publishedAt: string | null;
  featured: boolean;
  tags: Array<{ name: string; slug: string }>;
}

export interface BlogsSectionProps {
  featured: BlogSummaryItem | null;
  recent: BlogSummaryItem[];
}

function formatMonthYear(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d
    .toLocaleDateString("en-US", { month: "short", year: "numeric" })
    .toUpperCase();
}

export function BlogsSection({ featured, recent }: BlogsSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="blogs"
      className="relative mx-auto max-w-5xl px-6 py-20 sm:py-24 scroll-mt-24"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeading tag="writing" title="Blogs" />
      </motion.div>

      {/* Featured Article */}
      {featured ? (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12"
        >
          <Link href={`/blogs/${featured.slug}`} className="group block">
            <Card interactive className="p-6 sm:p-7">
              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="flex flex-col justify-between lg:col-span-7">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-silver">
                      FEATURED · {featured.categoryName}
                    </p>
                    <h3 className="mt-3 text-xl font-semibold tracking-tight text-text transition-colors group-hover:text-silver sm:text-2xl">
                      {featured.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-text-2">
                      {featured.excerpt}
                    </p>
                  </div>

                  <p className="mt-5 font-mono text-xs text-text-2">
                    {formatMonthYear(featured.publishedAt)} ·{" "}
                    {featured.readingMinutes} min read ·{" "}
                    <span className="text-silver group-hover:text-text">
                      Read article →
                    </span>
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-elevated">
                    {featured.coverUrl ? (
                      <Image
                        src={featured.coverUrl}
                        alt={featured.coverAlt ?? featured.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 400px"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-surface-2 font-mono text-xs text-text-muted">
                        Cover photo
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        </motion.div>
      ) : null}

      {/* 3 Recent Articles */}
      {recent.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {recent.slice(0, 3).map((post, idx) => (
            <motion.div
              key={post.id}
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: prefersReduced ? 0 : idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <Link href={`/blogs/${post.slug}`} className="group block h-full">
                <Card
                  interactive
                  className="flex h-full flex-col justify-between p-5"
                >
                  <div>
                    {post.coverUrl ? (
                      <div className="relative mb-4 aspect-[16/9] w-full overflow-hidden rounded-lg border border-border bg-surface-2">
                        <Image
                          src={post.coverUrl}
                          alt={post.coverAlt ?? post.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 320px"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>
                    ) : null}
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-2">
                      {post.categoryName}
                    </p>
                    <h3 className="mt-2.5 text-base font-semibold leading-snug text-text transition-colors group-hover:text-silver">
                      {post.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-text-2">
                      {post.excerpt}
                    </p>
                  </div>

                  <p className="mt-5 font-mono text-[11px] text-text-2">
                    {formatMonthYear(post.publishedAt)} · {post.readingMinutes} min
                  </p>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : null}

      <div className="mt-10 flex justify-center">
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface px-6 py-2.5 font-mono text-xs text-silver transition-all duration-200 hover:-translate-y-0.5 hover:border-silver/60 hover:text-text"
        >
          <span>View all articles</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
