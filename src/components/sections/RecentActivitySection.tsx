"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Card, Modal, SectionHeading } from "@/components/ui";
import type {
  ActivityType,
  RecentActivityItem,
} from "@/lib/repositories/activity";
import { cn } from "@/lib/utils";

export interface RecentActivitySectionProps {
  initialItems: RecentActivityItem[];
}

const FILTER_OPTIONS: Array<{ id: string; label: string; apiType: string }> = [
  { id: "ALL", label: "All", apiType: "" },
  { id: "PROJECT", label: "Projects", apiType: "PROJECT" },
  { id: "CERTIFICATION", label: "Certifications", apiType: "CERTIFICATION" },
  { id: "WORKSHOP", label: "Workshops", apiType: "WORKSHOP" },
  { id: "ACHIEVEMENT", label: "Achievements", apiType: "ACHIEVEMENT" },
  { id: "VOLUNTEERING", label: "Volunteering", apiType: "VOLUNTEERING" },
  { id: "BLOG", label: "Blogs", apiType: "BLOG" },
];

function formatMonthYear(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date
    .toLocaleDateString("en-US", { month: "short", year: "numeric" })
    .toUpperCase();
}

function getFooterLabel(item: RecentActivityItem): string {
  switch (item.type) {
    case "BLOG":
      return "Blogs ↓";
    case "PROJECT":
      return "Projects ↓";
    case "CERTIFICATION":
      return "Journey ↓ Certifications";
    case "WORKSHOP":
      return "Journey ↓ Workshops";
    case "ACHIEVEMENT":
      return "Journey ↓ Achievements";
    case "VOLUNTEERING":
      return "Journey ↓ Volunteering";
  }
}

function getDetailHref(item: RecentActivityItem): string {
  switch (item.type) {
    case "PROJECT":
      return `/projects/${item.slug}`;
    case "BLOG":
      return `/blogs/${item.slug}`;
    default:
      return item.journeyTab ? `/journey?tab=${item.journeyTab}` : "/journey";
  }
}

export function RecentActivitySection({
  initialItems,
}: RecentActivitySectionProps) {
  const prefersReduced = useReducedMotion();
  const [activeFilter, setActiveFilter] = React.useState<string>("ALL");
  const [items, setItems] = React.useState<RecentActivityItem[]>(initialItems);
  const [loading, setLoading] = React.useState(false);
  const [selectedItem, setSelectedItem] =
    React.useState<RecentActivityItem | null>(null);

  const handleFilterChange = async (filterId: string, apiType: string) => {
    setActiveFilter(filterId);

    // Filter immediately from initialItems as instant optimistic feedback,
    // then fetch fresh items from GET /api/recent-activity
    if (filterId === "ALL") {
      setItems(initialItems);
    } else {
      setItems(
        initialItems.filter(
          (item) => item.type === (filterId as ActivityType)
        )
      );
    }

    setLoading(true);
    try {
      const qs = new URLSearchParams({ limit: "6" });
      if (apiType) qs.set("type", apiType);
      const res = await fetch(`/api/recent-activity?${qs.toString()}`);
      if (res.ok) {
        const json = (await res.json()) as {
          ok: boolean;
          data?: RecentActivityItem[];
        };
        if (json.ok && Array.isArray(json.data) && json.data.length > 0) {
          setItems(json.data);
        }
      }
    } catch {
      // Keep optimistic / initial items if offline or DB not yet seeded
    } finally {
      setLoading(false);
    }
  };

  const handleSectionScroll = (
    e: React.MouseEvent,
    item: RecentActivityItem
  ) => {
    e.stopPropagation();
    const targetId = item.sectionAnchor.replace(/^#/, "");
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      if (item.journeyTab) {
        window.dispatchEvent(
          new CustomEvent("journey:select-tab", { detail: item.journeyTab })
        );
      }
    }
  };

  return (
    <section
      id="recent"
      className="relative mx-auto max-w-5xl px-6 py-20 sm:py-24 scroll-mt-24"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeading
          tag="latest"
          title="Recent Activity"
          subtitle="The newest additions across the portfolio, each linking to its section below."
        />
      </motion.div>

      {/* Filter chips */}
      <div
        role="tablist"
        aria-label="Filter recent activity"
        className="mt-8 flex flex-wrap items-center justify-center gap-2"
      >
        {FILTER_OPTIONS.map((opt) => {
          const isActive = activeFilter === opt.id;
          return (
            <button
              key={opt.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => handleFilterChange(opt.id, opt.apiType)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver",
                isActive
                  ? "border-silver-btn bg-silver-btn text-[#090909] shadow-[0_0_18px_rgba(191,196,206,0.28)]"
                  : "border-border-strong bg-surface text-text-2 hover:border-silver/50 hover:text-text"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* 6-card grid */}
      <motion.div
        layout
        className={cn(
          "mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 transition-opacity duration-200",
          loading && "opacity-75"
        )}
      >
        <AnimatePresence mode="popLayout">
          {items.length > 0 ? (
            items.slice(0, 6).map((item, idx) => (
              <motion.div
                key={`${item.type}-${item.id}`}
                layout
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.4,
                  delay: prefersReduced ? 0 : idx * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Card
                  interactive
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedItem(item)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedItem(item);
                    }
                  }}
                  className="flex h-full flex-col justify-between p-5 sm:p-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.12em] text-text-2">
                      <span>{item.type}</span>
                      <span>{formatMonthYear(item.date)}</span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold leading-snug text-text">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-text-2">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-5 pt-1">
                    <button
                      type="button"
                      onClick={(e) => handleSectionScroll(e, item)}
                      className="inline-flex items-center gap-1 font-mono text-xs text-silver transition-colors hover:text-text cursor-pointer"
                    >
                      <span>{getFooterLabel(item)}</span>
                    </button>
                  </div>
                </Card>
              </motion.div>
            ))
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full rounded-xl border border-border-strong bg-surface p-10 text-center text-sm text-text-2"
            >
              No published items found for this category yet.
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Detail Modal */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title}
        description={
          selectedItem
            ? `${selectedItem.type} · ${formatMonthYear(selectedItem.date)}`
            : undefined
        }
      >
        {selectedItem ? (
          <div className="flex flex-col gap-5">
            <p className="text-sm leading-relaxed text-text-2">
              {selectedItem.summary}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={(e) => {
                  const target = selectedItem;
                  setSelectedItem(null);
                  handleSectionScroll(e, target);
                }}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-text-2 hover:text-text cursor-pointer"
              >
                <ArrowDown className="h-3.5 w-3.5" />
                <span>Jump to section</span>
              </button>

              <Link
                href={getDetailHref(selectedItem)}
                onClick={() => setSelectedItem(null)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-silver-btn px-5 text-xs font-medium text-[#090909] shadow-[var(--shadow-silver-btn)] transition-all hover:bg-white"
              >
                <span>Open details</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
