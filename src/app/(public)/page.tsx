import { unstable_cache } from "next/cache";
import { AboutSection } from "@/components/sections/AboutSection";
import {
  EducationSection,
  type EducationItem,
} from "@/components/sections/EducationSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { RecentActivitySection } from "@/components/sections/RecentActivitySection";
import {
  getRecentActivity,
  type RecentActivityItem,
} from "@/lib/repositories/activity";
import { listEducations } from "@/lib/repositories/education";
import { getPublicProfile } from "@/lib/repositories/profile";
import { CACHE_TAGS } from "@/lib/services/cache";

const DEFAULT_ABOUT_PARAGRAPHS = [
  "I'm a Software Engineering undergraduate at Sabaragamuwa University of Sri Lanka. I enjoy turning ideas into reliable, shippable software and building full-stack applications end to end.",
  "I take part in interuniversity hackathons and startup competitions, and I help organise university events, which is where I learned to ship under real deadlines.",
  "Lately I'm drawn to the infrastructure behind software: automation, CI/CD and cloud. My goal is to grow into a DevOps / Cloud engineer.",
];

const DEFAULT_EDUCATIONS: EducationItem[] = [
  {
    id: "edu-1",
    institution: "Sabaragamuwa University",
    qualification: "BSc in Software Engineering",
    startYear: "[YEAR]",
    endYear: null,
    isCurrent: true,
    location: "Sri Lanka",
    description:
      "Full-stack development, software engineering principles, with DevOps and cloud as a growing focus.",
  },
  {
    id: "edu-2",
    institution: "[School name]",
    qualification: "G.C.E. Advanced Level",
    startYear: "[YEAR]",
    endYear: "[YEAR]",
    isCurrent: false,
    location: "[Location]",
    description: "[Stream]. Add results or highlights.",
  },
  {
    id: "edu-3",
    institution: "[School name]",
    qualification: "G.C.E. Ordinary Level",
    startYear: "[YEAR]",
    endYear: null,
    isCurrent: false,
    location: "[Location]",
    description: "Add results or highlights.",
  },
];

const DEFAULT_RECENT_ACTIVITY: RecentActivityItem[] = [
  {
    type: "BLOG",
    id: "sample-blog-1",
    slug: "docker-layers-explained-simply",
    title: "Docker layers explained simply",
    summary: "Why image size and the build cache matter.",
    date: "2026-12-01T00:00:00.000Z",
    sectionAnchor: "#blogs",
    journeyTab: null,
  },
  {
    type: "PROJECT",
    id: "sample-proj-1",
    slug: "certifyme",
    title: "CertifyMe: credential flow",
    summary: "Verified digital credential platform for DHack Round 01.",
    date: "2026-11-15T00:00:00.000Z",
    sectionAnchor: "#projects",
    journeyTab: null,
  },
  {
    type: "CERTIFICATION",
    id: "sample-cert-1",
    slug: "aws-cloud-practitioner",
    title: "Cloud Practitioner foundations",
    summary: "Core cloud concepts, billing and shared responsibility.",
    date: "2026-10-10T00:00:00.000Z",
    sectionAnchor: "#journey",
    journeyTab: "certifications",
  },
  {
    type: "WORKSHOP",
    id: "sample-work-1",
    slug: "kubernetes-fundamentals",
    title: "Kubernetes fundamentals",
    summary: "Pods, services and deployments on a local cluster.",
    date: "2026-09-18T00:00:00.000Z",
    sectionAnchor: "#journey",
    journeyTab: "workshops",
  },
  {
    type: "ACHIEVEMENT",
    id: "sample-ach-1",
    slug: "hackathon-finalist",
    title: "Hackathon finalist",
    summary: "Working prototype shipped in 24 hours with a team.",
    date: "2026-08-12T00:00:00.000Z",
    sectionAnchor: "#journey",
    journeyTab: "achievements",
  },
  {
    type: "VOLUNTEERING",
    id: "sample-vol-1",
    slug: "tech-event-committee",
    title: "Tech event committee",
    summary: "Logistics and registration for a campus event.",
    date: "2026-07-05T00:00:00.000Z",
    sectionAnchor: "#journey",
    journeyTab: "volunteering",
  },
];

const getCachedRecentActivity = unstable_cache(
  async () => getRecentActivity(6),
  ["home-recent-activity"],
  { tags: [CACHE_TAGS.activity], revalidate: 60 }
);

export default async function HomePage() {
  let profile = null;
  let educations: EducationItem[] = [];
  let recentActivity: RecentActivityItem[] = [];

  try {
    [profile, educations, recentActivity] = await Promise.all([
      getPublicProfile(),
      listEducations(),
      getCachedRecentActivity(),
    ]);
  } catch {
    profile = null;
    educations = [];
    recentActivity = [];
  }

  return (
    <>
      <HeroSection
        fullName={profile?.fullName ?? "Dasun"}
        headline={profile?.headline ?? "software · devops · cloud"}
        intro={
          profile?.intro ??
          "Software Engineering undergraduate at Sabaragamuwa University of Sri Lanka, building full-stack software and exploring DevOps and cloud engineering."
        }
        githubUrl={profile?.github ?? "https://github.com/yourusername"}
        avatarUrl={profile?.avatarMedia?.url ?? "/images/avatar.png"}
        openToWork={profile?.openToWork ?? true}
        openToWorkText={
          profile?.openToWorkText ?? "Open to internships & collaborations"
        }
      />
      <AboutSection
        paragraphs={
          profile?.aboutParagraphs && profile.aboutParagraphs.length > 0
            ? profile.aboutParagraphs
            : DEFAULT_ABOUT_PARAGRAPHS
        }
      />
      <EducationSection
        items={educations.length > 0 ? educations : DEFAULT_EDUCATIONS}
      />
      <RecentActivitySection
        initialItems={
          recentActivity.length > 0 ? recentActivity : DEFAULT_RECENT_ACTIVITY
        }
      />
    </>
  );
}
