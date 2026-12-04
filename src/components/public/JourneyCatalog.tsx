"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Card, Chip, Modal, Tabs } from "@/components/ui";
import type { JourneyData } from "@/components/sections/JourneySection";
import { cn } from "@/lib/utils";

type TabId = "achievements" | "certifications" | "workshops" | "volunteering";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function getYear(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : String(d.getFullYear());
}

export function JourneyCatalog({
  data,
  initialTab = "achievements",
}: {
  data: JourneyData;
  initialTab?: string;
}) {
  const validInitial: TabId =
    initialTab === "certifications" ||
    initialTab === "workshops" ||
    initialTab === "volunteering"
      ? initialTab
      : "achievements";

  const [activeTab, setActiveTab] = React.useState<TabId>(validInitial);
  const [selectedYear, setSelectedYear] = React.useState<string>("ALL");
  const [lightbox, setLightbox] = React.useState<{
    url: string;
    title: string;
  } | null>(null);

  const years = React.useMemo(() => {
    const allDates = [
      ...data.achievements.map((a) => getYear(a.date)),
      ...data.certifications.map((c) => getYear(c.issueDate)),
      ...data.workshops.map((w) => getYear(w.date)),
      ...data.volunteerings.map((v) => getYear(v.date)),
    ].filter(Boolean);
    return Array.from(new Set(allDates)).sort((a, b) => b.localeCompare(a));
  }, [data]);

  const filterYear = (iso: string) =>
    selectedYear === "ALL" || getYear(iso) === selectedYear;

  const achievements = data.achievements.filter((a) => filterYear(a.date));
  const certifications = data.certifications.filter((c) =>
    filterYear(c.issueDate)
  );
  const workshops = data.workshops.filter((w) => filterYear(w.date));
  const volunteerings = data.volunteerings.filter((v) => filterYear(v.date));

  return (
    <div className="mt-10">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <Tabs
          layoutId="journey-page-tabs"
          activeId={activeTab}
          onChange={(id) => setActiveTab(id as TabId)}
          items={[
            { id: "achievements", label: "Achievements", count: achievements.length },
            { id: "certifications", label: "Certifications", count: certifications.length },
            { id: "workshops", label: "Workshops", count: workshops.length },
            { id: "volunteering", label: "Volunteering", count: volunteerings.length },
          ]}
        />

        {years.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", ...years].map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setSelectedYear(yr)}
                className={cn(
                  "rounded-full border px-3 py-1 font-mono text-xs transition-colors cursor-pointer",
                  selectedYear === yr
                    ? "border-silver-btn bg-silver-btn text-[#090909]"
                    : "border-border-strong bg-surface text-text-2 hover:text-text"
                )}
              >
                {yr === "ALL" ? "All years" : yr}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {activeTab === "achievements" &&
          achievements.map((item) => (
            <Card key={item.id} interactive className="flex flex-col gap-3 p-6">
              {item.imageUrl ? (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({ url: item.imageUrl!, title: item.title })
                  }
                  className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-border bg-surface-2 cursor-pointer"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                </button>
              ) : null}
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-text">{item.title}</h3>
                <span className="font-mono text-xs text-text-2">
                  {formatDate(item.date)}
                </span>
              </div>
              <p className="text-xs font-mono text-silver">
                {item.organization}
                {item.awardDetails ? ` · ${item.awardDetails}` : ""}
              </p>
              <p className="text-sm leading-relaxed text-text-2">
                {item.description}
              </p>
            </Card>
          ))}

        {activeTab === "certifications" &&
          certifications.map((item) => (
            <Card key={item.id} interactive className="flex flex-col gap-3 p-6">
              {item.imageUrl ? (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({ url: item.imageUrl!, title: item.name })
                  }
                  className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-border bg-surface-2 cursor-pointer"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                </button>
              ) : null}
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-text">{item.name}</h3>
                <span className="font-mono text-xs text-text-2">
                  {formatDate(item.issueDate)}
                </span>
              </div>
              <p className="text-xs font-mono text-silver">{item.issuer}</p>
              {item.credentialUrl ? (
                <div className="pt-1">
                  <a
                    href={item.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-text hover:text-silver"
                  >
                    <span>Verify credential</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : null}
            </Card>
          ))}

        {activeTab === "workshops" &&
          workshops.map((item) => (
            <Card key={item.id} interactive className="flex flex-col gap-3 p-6">
              {item.imageUrl ? (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({ url: item.imageUrl!, title: item.name })
                  }
                  className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-border bg-surface-2 cursor-pointer"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                </button>
              ) : null}
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-text">{item.name}</h3>
                <span className="font-mono text-xs text-text-2">
                  {formatDate(item.date)}
                </span>
              </div>
              <p className="text-xs font-mono text-silver">
                {item.organizer} · {item.location}
              </p>
              {item.topics.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.topics.map((t) => (
                    <Chip key={t} subtle className="text-[11px]">
                      {t}
                    </Chip>
                  ))}
                </div>
              ) : null}
            </Card>
          ))}

        {activeTab === "volunteering" &&
          volunteerings.map((item) => (
            <Card key={item.id} interactive className="flex flex-col gap-3 p-6">
              {item.imageUrl ? (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({ url: item.imageUrl!, title: item.activity })
                  }
                  className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-border bg-surface-2 cursor-pointer"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.activity}
                    fill
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                </button>
              ) : null}
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-text">
                  {item.activity}
                </h3>
                <span className="font-mono text-xs text-text-2">
                  {formatDate(item.date)}
                </span>
              </div>
              <p className="text-xs font-mono text-silver">
                {item.organization} · {item.role}
              </p>
              <p className="text-sm leading-relaxed text-text-2">
                {item.description}
              </p>
            </Card>
          ))}
      </div>

      {/* Image Lightbox Modal */}
      <Modal
        open={Boolean(lightbox)}
        onClose={() => setLightbox(null)}
        title={lightbox?.title}
        className="max-w-3xl"
      >
        {lightbox ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border-strong bg-surface-2">
            <Image
              src={lightbox.url}
              alt={lightbox.title}
              fill
              sizes="768px"
              className="object-contain"
            />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
