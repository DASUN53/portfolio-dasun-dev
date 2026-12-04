import type { Metadata } from "next";
import Link from "next/link";

export const instant = false;
import { unstable_cache } from "next/cache";
import { ArrowLeft } from "lucide-react";
import { JourneyCatalog } from "@/components/public/JourneyCatalog";
import type { JourneyData } from "@/components/sections/JourneySection";
import { SectionHeading } from "@/components/ui";
import { listPublicJourney } from "@/lib/repositories/journey";
import { CACHE_TAGS } from "@/lib/services/cache";

export const metadata: Metadata = {
  title: "Journey — Dasun.dev",
  description:
    "Achievements, certifications, workshops, and volunteering milestones.",
};

const getCachedJourney = unstable_cache(
  async () => listPublicJourney(),
  ["public-journey-all"],
  { tags: [CACHE_TAGS.journey], revalidate: 60 }
);

export default async function JourneyPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;

  let journeyData: JourneyData = {
    achievements: [],
    certifications: [],
    workshops: [],
    volunteerings: [],
  };

  try {
    const raw = await getCachedJourney();
    journeyData = {
      achievements: raw.achievements.map((a) => ({
        id: a.id,
        slug: a.slug,
        title: a.title,
        organization: a.organization,
        date: a.date.toISOString(),
        description: a.description,
        awardDetails: a.awardDetails,
        imageUrl: a.imageMedia?.url ?? null,
      })),
      certifications: raw.certifications.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        issuer: c.issuer,
        issueDate: c.issueDate.toISOString(),
        expiryDate: c.expiryDate ? c.expiryDate.toISOString() : null,
        credentialUrl: c.credentialUrl,
        imageUrl: c.imageMedia?.url ?? null,
      })),
      workshops: raw.workshops.map((w) => ({
        id: w.id,
        slug: w.slug,
        name: w.name,
        organizer: w.organizer,
        date: w.date.toISOString(),
        location: w.location,
        topics: w.topics,
        imageUrl: w.images[0]?.media.url ?? null,
      })),
      volunteerings: raw.volunteerings.map((v) => ({
        id: v.id,
        slug: v.slug,
        activity: v.activity,
        organization: v.organization,
        role: v.role,
        date: v.date.toISOString(),
        description: v.description,
        imageUrl: v.images[0]?.media.url ?? null,
      })),
    };
  } catch {
    // Fallback empty arrays if DB isn't migrated yet
  }

  return (
    <div className="mx-auto max-w-5xl px-6 pt-32 pb-24">
      <Link
        href="/#journey"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-text-2 hover:text-text"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to home</span>
      </Link>

      <div className="mt-6">
        <SectionHeading
          align="left"
          tag="milestones"
          title="Journey"
          subtitle="Achievements, certifications, hands-on workshops, and community volunteering."
        />
      </div>

      <JourneyCatalog data={journeyData} initialTab={tab} />
    </div>
  );
}
