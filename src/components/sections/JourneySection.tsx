"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Card, Chip, Modal, SectionHeading, Tabs } from "@/components/ui";

export interface JourneyAchievement {
  id: string;
  slug: string;
  title: string;
  organization: string;
  date: string;
  description: string;
  awardDetails: string | null;
  imageUrl: string | null;
}

export interface JourneyCertification {
  id: string;
  slug: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate: string | null;
  credentialUrl: string | null;
  imageUrl: string | null;
}

export interface JourneyWorkshop {
  id: string;
  slug: string;
  name: string;
  organizer: string;
  date: string;
  location: string;
  topics: string[];
  imageUrl: string | null;
}

export interface JourneyVolunteering {
  id: string;
  slug: string;
  activity: string;
  organization: string;
  role: string;
  date: string;
  description: string;
  imageUrl: string | null;
}

export interface JourneyData {
  achievements: JourneyAchievement[];
  certifications: JourneyCertification[];
  workshops: JourneyWorkshop[];
  volunteerings: JourneyVolunteering[];
}

export interface JourneySectionProps {
  data: JourneyData;
}

type JourneyTabId =
  | "achievements"
  | "certifications"
  | "workshops"
  | "volunteering";

interface SelectedModalItem {
  category: string;
  title: string;
  subtitle: string;
  date: string;
  description?: string;
  topics?: string[];
  verifyUrl?: string | null;
  imageUrl?: string | null;
}

function formatMonthYear(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d
    .toLocaleDateString("en-US", { month: "short", year: "numeric" })
    .toUpperCase();
}

export function JourneySection({ data }: JourneySectionProps) {
  const prefersReduced = useReducedMotion();
  const [mobileTab, setMobileTab] =
    React.useState<JourneyTabId>("achievements");
  const [selected, setSelected] = React.useState<SelectedModalItem | null>(
    null
  );

  // Listen for RecentActivity footer clicks (e.g. "Journey ↓ Certifications")
  React.useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail as JourneyTabId;
      if (
        detail === "achievements" ||
        detail === "certifications" ||
        detail === "workshops" ||
        detail === "volunteering"
      ) {
        setMobileTab(detail);
      }
    };
    window.addEventListener("journey:select-tab", handler);
    return () => window.removeEventListener("journey:select-tab", handler);
  }, []);

  const renderColumnCards = (tabId: JourneyTabId) => {
    switch (tabId) {
      case "achievements":
        return data.achievements.map((item) => (
          <Card
            key={item.id}
            interactive
            role="button"
            tabIndex={0}
            onClick={() =>
              setSelected({
                category: "Achievement",
                title: item.title,
                subtitle: item.organization,
                date: formatMonthYear(item.date),
                description: item.awardDetails
                  ? `${item.awardDetails} — ${item.description}`
                  : item.description,
                imageUrl: item.imageUrl,
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSelected({
                  category: "Achievement",
                  title: item.title,
                  subtitle: item.organization,
                  date: formatMonthYear(item.date),
                  description: item.description,
                  imageUrl: item.imageUrl,
                });
              }
            }}
            className="p-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver"
          >
            <h4 className="text-sm font-semibold text-text">{item.title}</h4>
            <p className="mt-1 text-xs text-text-2">{item.organization}</p>
            <p className="mt-2.5 font-mono text-[11px] text-text-2">
              {formatMonthYear(item.date)}
            </p>
          </Card>
        ));

      case "certifications":
        return data.certifications.map((item) => (
          <Card
            key={item.id}
            interactive
            role="button"
            tabIndex={0}
            onClick={() =>
              setSelected({
                category: "Certification",
                title: item.name,
                subtitle: item.issuer,
                date: formatMonthYear(item.issueDate),
                verifyUrl: item.credentialUrl,
                imageUrl: item.imageUrl,
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSelected({
                  category: "Certification",
                  title: item.name,
                  subtitle: item.issuer,
                  date: formatMonthYear(item.issueDate),
                  verifyUrl: item.credentialUrl,
                  imageUrl: item.imageUrl,
                });
              }
            }}
            className="p-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver"
          >
            <h4 className="text-sm font-semibold text-text">{item.name}</h4>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-text-2">
              <span>{item.issuer}</span>
              {item.credentialUrl ? (
                <>
                  <span>·</span>
                  <a
                    href={item.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-0.5 text-silver hover:text-text"
                  >
                    Verify <ArrowUpRight className="h-3 w-3" />
                  </a>
                </>
              ) : null}
            </div>
            <p className="mt-2.5 font-mono text-[11px] text-text-2">
              {formatMonthYear(item.issueDate)}
            </p>
          </Card>
        ));

      case "workshops":
        return data.workshops.map((item) => (
          <Card
            key={item.id}
            interactive
            role="button"
            tabIndex={0}
            onClick={() =>
              setSelected({
                category: "Workshop",
                title: item.name,
                subtitle: `${item.organizer} · ${item.location}`,
                date: formatMonthYear(item.date),
                topics: item.topics,
                imageUrl: item.imageUrl,
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSelected({
                  category: "Workshop",
                  title: item.name,
                  subtitle: `${item.organizer} · ${item.location}`,
                  date: formatMonthYear(item.date),
                  topics: item.topics,
                  imageUrl: item.imageUrl,
                });
              }
            }}
            className="p-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver"
          >
            <h4 className="text-sm font-semibold text-text">{item.name}</h4>
            <p className="mt-1 text-xs text-text-2">
              {item.organizer} · {item.location}
            </p>
            <p className="mt-2.5 font-mono text-[11px] text-text-2">
              {formatMonthYear(item.date)}
            </p>
          </Card>
        ));

      case "volunteering":
        return data.volunteerings.map((item) => (
          <Card
            key={item.id}
            interactive
            role="button"
            tabIndex={0}
            onClick={() =>
              setSelected({
                category: "Volunteering",
                title: item.activity,
                subtitle: `${item.organization} · ${item.role}`,
                date: formatMonthYear(item.date),
                description: item.description,
                imageUrl: item.imageUrl,
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSelected({
                  category: "Volunteering",
                  title: item.activity,
                  subtitle: `${item.organization} · ${item.role}`,
                  date: formatMonthYear(item.date),
                  description: item.description,
                  imageUrl: item.imageUrl,
                });
              }
            }}
            className="p-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver"
          >
            <h4 className="text-sm font-semibold text-text">{item.activity}</h4>
            <p className="mt-1 text-xs text-text-2">Role: {item.role}</p>
            <p className="mt-2.5 font-mono text-[11px] text-text-2">
              {formatMonthYear(item.date)}
            </p>
          </Card>
        ));
    }
  };

  const columns: Array<{ id: JourneyTabId; label: string; count: number }> = [
    {
      id: "achievements",
      label: "Achievements",
      count: data.achievements.length,
    },
    {
      id: "certifications",
      label: "Certifications",
      count: data.certifications.length,
    },
    { id: "workshops", label: "Workshops", count: data.workshops.length },
    {
      id: "volunteering",
      label: "Volunteering",
      count: data.volunteerings.length,
    },
  ];

  return (
    <section
      id="journey"
      className="relative mx-auto max-w-5xl px-6 py-20 sm:py-24 scroll-mt-24"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeading tag="milestones" title="Journey" />
      </motion.div>

      {/* Mobile (<640px): Tabs */}
      <div className="mt-8 sm:hidden">
        <div className="flex justify-center">
          <Tabs
            layoutId="journey-mobile-tabs"
            activeId={mobileTab}
            onChange={(id) => setMobileTab(id as JourneyTabId)}
            items={columns.map((c) => ({
              id: c.id,
              label: c.label,
              count: c.count,
            }))}
          />
        </div>
        <div className="mt-6 flex max-h-[420px] flex-col gap-3 overflow-y-auto pr-1 thin-scrollbar">
          {renderColumnCards(mobileTab)}
        </div>
      </div>

      {/* Tablet (2 cols) & Desktop (4 cols) with independent scrollable stacks */}
      <div className="mt-12 hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {columns.map((col, idx) => (
          <motion.div
            key={col.id}
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: prefersReduced ? 0 : idx * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-2">
                {col.label}
              </h3>
              {col.count > 2 ? (
                <span className="font-mono text-[10px] text-silver">
                  {col.count} · scroll
                </span>
              ) : null}
            </div>

            <div className="relative">
              <div className="flex max-h-[340px] flex-col gap-3 overflow-y-auto pr-1.5 pb-2 thin-scrollbar">
                {renderColumnCards(col.id)}
              </div>
              {col.count > 2 ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-bg to-transparent"
                />
              ) : null}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          href="/journey"
          className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface px-6 py-2.5 font-mono text-xs text-silver transition-all duration-200 hover:-translate-y-0.5 hover:border-silver/60 hover:text-text"
        >
          <span>Explore full journey</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Item detail modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title}
        description={
          selected
            ? `${selected.category} · ${selected.subtitle} · ${selected.date}`
            : undefined
        }
      >
        {selected ? (
          <div className="flex flex-col gap-4">
            {selected.imageUrl ? (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border-strong bg-surface-2">
                <Image
                  src={selected.imageUrl}
                  alt={selected.title}
                  fill
                  sizes="480px"
                  className="object-cover"
                />
              </div>
            ) : null}
            {selected.description ? (
              <p className="text-sm leading-relaxed text-text-2">
                {selected.description}
              </p>
            ) : null}
            {selected.topics && selected.topics.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {selected.topics.map((topic) => (
                  <Chip key={topic} subtle className="text-[11px]">
                    {topic}
                  </Chip>
                ))}
              </div>
            ) : null}
            {selected.verifyUrl ? (
              <div className="pt-2">
                <a
                  href={selected.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-silver-btn px-5 text-xs font-medium text-[#090909] shadow-[var(--shadow-silver-btn)] hover:bg-white"
                >
                  <span>Verify credential</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
