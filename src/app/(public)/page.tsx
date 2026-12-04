import { unstable_cache } from "next/cache";
import { AboutSection } from "@/components/sections/AboutSection";
import {
  EducationSection,
  type EducationItem,
} from "@/components/sections/EducationSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { RecentActivitySection } from "@/components/sections/RecentActivitySection";
import {
  SkillsSection,
  type SkillCategoryItem,
} from "@/components/sections/SkillsSection";
import {
  getRecentActivity,
  type RecentActivityItem,
} from "@/lib/repositories/activity";
import { listEducations } from "@/lib/repositories/education";
import { getPublicProfile } from "@/lib/repositories/profile";
import { listSkillCategoriesWithSkills } from "@/lib/repositories/skills";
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

const DEFAULT_SKILL_CATEGORIES: SkillCategoryItem[] = [
  {
    id: "cat-1",
    name: "LANGUAGES",
    skills: [
      { id: "s1", name: "JavaScript", isLearning: false },
      { id: "s2", name: "TypeScript", isLearning: false },
      { id: "s3", name: "Python", isLearning: false },
      { id: "s4", name: "Java", isLearning: false },
      { id: "s5", name: "SQL", isLearning: false },
    ],
  },
  {
    id: "cat-2",
    name: "FRONTEND",
    skills: [
      { id: "s6", name: "React", isLearning: false },
      { id: "s7", name: "Next.js", isLearning: false },
      { id: "s8", name: "Tailwind CSS", isLearning: false },
    ],
  },
  {
    id: "cat-3",
    name: "BACKEND",
    skills: [
      { id: "s9", name: "Node.js", isLearning: false },
      { id: "s10", name: "REST APIs", isLearning: false },
    ],
  },
  {
    id: "cat-4",
    name: "DEVOPS",
    skills: [
      { id: "s11", name: "Docker", isLearning: false },
      { id: "s12", name: "GitHub Actions", isLearning: false },
      { id: "s13", name: "Linux", isLearning: false },
    ],
  },
  {
    id: "cat-5",
    name: "CLOUD",
    skills: [
      { id: "s14", name: "AWS", isLearning: true },
      { id: "s15", name: "Terraform", isLearning: true },
    ],
  },
  {
    id: "cat-6",
    name: "DATABASES",
    skills: [
      { id: "s16", name: "PostgreSQL", isLearning: false },
      { id: "s17", name: "MongoDB", isLearning: false },
    ],
  },
  {
    id: "cat-7",
    name: "TOOLS",
    skills: [
      { id: "s18", name: "Git", isLearning: false },
      { id: "s19", name: "VS Code", isLearning: false },
      { id: "s20", name: "Figma", isLearning: false },
    ],
  },
];

const getCachedRecentActivity = unstable_cache(
  async () => getRecentActivity(6),
  ["home-recent-activity"],
  { tags: [CACHE_TAGS.activity], revalidate: 60 }
);

const getCachedSkills = unstable_cache(
  async () => listSkillCategoriesWithSkills(),
  ["home-skills"],
  { tags: [CACHE_TAGS.skills], revalidate: 60 }
);

export default async function HomePage() {
  let profile = null;
  let educations: EducationItem[] = [];
  let recentActivity: RecentActivityItem[] = [];
  let skillCategories: SkillCategoryItem[] = [];

  try {
    [profile, educations, recentActivity, skillCategories] = await Promise.all([
      getPublicProfile(),
      listEducations(),
      getCachedRecentActivity(),
      getCachedSkills(),
    ]);
  } catch {
    profile = null;
    educations = [];
    recentActivity = [];
    skillCategories = [];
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
      <SkillsSection
        categories={
          skillCategories.length > 0
            ? skillCategories
            : DEFAULT_SKILL_CATEGORIES
        }
      />
    </>
  );
}
