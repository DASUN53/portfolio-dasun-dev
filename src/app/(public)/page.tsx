import { unstable_cache } from "next/cache";
import { AboutSection } from "@/components/sections/AboutSection";
import {
  BlogsSection,
  type BlogSummaryItem,
} from "@/components/sections/BlogsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import {
  EducationSection,
  type EducationItem,
} from "@/components/sections/EducationSection";
import { HeroSection } from "@/components/sections/HeroSection";
import {
  JourneySection,
  type JourneyData,
} from "@/components/sections/JourneySection";
import {
  ProjectsSection,
  type ProjectSummaryItem,
} from "@/components/sections/ProjectsSection";
import { RecentActivitySection } from "@/components/sections/RecentActivitySection";
import {
  SkillsSection,
  type SkillCategoryItem,
} from "@/components/sections/SkillsSection";
import {
  getRecentActivity,
  type RecentActivityItem,
} from "@/lib/repositories/activity";
import { getFeaturedAndRecentBlogs } from "@/lib/repositories/blogs";
import { listEducations } from "@/lib/repositories/education";
import { listPublicJourney } from "@/lib/repositories/journey";
import { getPublicProfile } from "@/lib/repositories/profile";
import { listFeaturedProjects } from "@/lib/repositories/projects";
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

const DEFAULT_PROJECTS: ProjectSummaryItem[] = [
  {
    id: "proj-1",
    slug: "certifyme",
    title: "CertifyMe",
    summary:
      "Verified digital credential platform, built as a DHack Round 01 competition submission.",
    category: "FULLSTACK",
    repoUrl: "https://github.com/yourusername/certifyme",
    liveUrl: null,
    coverUrl: null,
    coverAlt: null,
    techs: ["Next.js", "TypeScript", "PostgreSQL", "Docker"],
  },
  {
    id: "proj-2",
    slug: "esports-hub",
    title: "E-Sports Hub",
    summary: "Full-stack E-Sports Hub platform.",
    category: "FULLSTACK",
    repoUrl: "https://github.com/yourusername/esports-hub",
    liveUrl: null,
    coverUrl: null,
    coverAlt: null,
    techs: ["React", "Node.js", "PostgreSQL", "Tailwind CSS"],
  },
  {
    id: "proj-3",
    slug: "onewadak-lk",
    title: "onewadak.lk",
    summary: "Sri Lankan local services marketplace concept.",
    category: "CLOUD",
    repoUrl: "https://github.com/yourusername/onewadak",
    liveUrl: "https://onewadak.lk",
    coverUrl: null,
    coverAlt: null,
    techs: ["Next.js", "TypeScript", "AWS S3", "PostgreSQL"],
  },
];

const DEFAULT_JOURNEY: JourneyData = {
  achievements: [
    {
      id: "ach-1",
      slug: "hackathon-finalist",
      title: "Hackathon finalist",
      organization: "Organizer name",
      date: "2026-08-12T00:00:00.000Z",
      description: "Working prototype shipped in 24 hours with a team.",
      awardDetails: "Top 5 Finalist",
      imageUrl: null,
    },
    {
      id: "ach-2",
      slug: "award-title",
      title: "[Award title]",
      organization: "[Organization]",
      date: "2026-05-01T00:00:00.000Z",
      description: "Placeholder achievement entry.",
      awardDetails: null,
      imageUrl: null,
    },
  ],
  certifications: [
    {
      id: "cert-1",
      slug: "cloud-practitioner-foundations",
      name: "Cloud Practitioner foundations",
      issuer: "Issuer",
      issueDate: "2026-10-10T00:00:00.000Z",
      expiryDate: null,
      credentialUrl: "https://aws.amazon.com/verification",
      imageUrl: null,
    },
    {
      id: "cert-2",
      slug: "certification-placeholder",
      name: "[Certification]",
      issuer: "[Issuer]",
      issueDate: "2026-04-01T00:00:00.000Z",
      expiryDate: null,
      credentialUrl: "https://example.com",
      imageUrl: null,
    },
  ],
  workshops: [
    {
      id: "work-1",
      slug: "kubernetes-fundamentals",
      name: "Kubernetes fundamentals",
      organizer: "Organizer",
      date: "2026-09-18T00:00:00.000Z",
      location: "Colombo",
      topics: ["Pods", "Services", "Deployments"],
      imageUrl: null,
    },
    {
      id: "work-2",
      slug: "workshop-placeholder",
      name: "[Workshop]",
      organizer: "[Organizer]",
      date: "2026-03-01T00:00:00.000Z",
      location: "Sri Lanka",
      topics: ["Docker", "CI/CD"],
      imageUrl: null,
    },
  ],
  volunteerings: [
    {
      id: "vol-1",
      slug: "tech-event-committee",
      activity: "Tech event committee",
      organization: "SUSL FOSS",
      role: "logistics",
      date: "2026-07-05T00:00:00.000Z",
      description: "Logistics and registration for a campus event.",
      imageUrl: null,
    },
    {
      id: "vol-2",
      slug: "activity-placeholder",
      activity: "[Activity]",
      organization: "[Organization]",
      role: "Volunteer",
      date: "2026-02-01T00:00:00.000Z",
      description: "Community volunteering placeholder.",
      imageUrl: null,
    },
  ],
};

const DEFAULT_FEATURED_BLOG: BlogSummaryItem = {
  id: "blog-feat-1",
  slug: "docker-layers-explained-simply",
  title: "Docker layers explained simply",
  excerpt:
    "Why image size and the build cache matter, and how to structure a Dockerfile so deploys stay fast.",
  categoryName: "DEVOPS",
  categorySlug: "devops",
  coverUrl: null,
  coverAlt: null,
  readingMinutes: 6,
  publishedAt: "2026-12-01T00:00:00.000Z",
  featured: true,
  tags: [],
};

const DEFAULT_RECENT_BLOGS: BlogSummaryItem[] = [
  {
    id: "blog-rec-1",
    slug: "cloud-cost-basics-for-student-projects",
    title: "What I learned from my first cloud deployment",
    excerpt: "Notes on regions, IAM and keeping costs low.",
    categoryName: "CLOUD",
    categorySlug: "cloud",
    coverUrl: null,
    coverAlt: null,
    readingMinutes: 5,
    publishedAt: "2026-11-10T00:00:00.000Z",
    featured: false,
    tags: [],
  },
  {
    id: "blog-rec-2",
    slug: "zero-to-cicd-with-github-actions",
    title: "A simple pipeline with GitHub Actions",
    excerpt: "Lint, test and deploy on every push.",
    categoryName: "CI/CD",
    categorySlug: "devops",
    coverUrl: null,
    coverAlt: null,
    readingMinutes: 7,
    publishedAt: "2026-10-15T00:00:00.000Z",
    featured: false,
    tags: [],
  },
  {
    id: "blog-rec-3",
    slug: "balancing-university-labs-and-side-projects",
    title: "Lessons from my first hackathon",
    excerpt: "Scoping, teamwork and shipping in 24 hours.",
    categoryName: "CAREER",
    categorySlug: "student-life",
    coverUrl: null,
    coverAlt: null,
    readingMinutes: 4,
    publishedAt: "2026-09-20T00:00:00.000Z",
    featured: false,
    tags: [],
  },
];

const getCachedProfile = unstable_cache(
  async () => getPublicProfile(),
  ["home-profile"],
  { tags: [CACHE_TAGS.profile], revalidate: 60 }
);

const getCachedEducations = unstable_cache(
  async () => listEducations(),
  ["home-educations"],
  { tags: [CACHE_TAGS.profile], revalidate: 60 }
);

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

const getCachedFeaturedProjects = unstable_cache(
  async () => listFeaturedProjects(),
  ["home-featured-projects"],
  { tags: [CACHE_TAGS.projects], revalidate: 60 }
);

const getCachedJourney = unstable_cache(
  async () => listPublicJourney(),
  ["home-journey"],
  { tags: [CACHE_TAGS.journey], revalidate: 60 }
);

const getCachedHomeBlogs = unstable_cache(
  async () => getFeaturedAndRecentBlogs(),
  ["home-blogs"],
  { tags: [CACHE_TAGS.blogs], revalidate: 60 }
);

export default async function HomePage() {
  let profile = null;
  let educations: EducationItem[] = [];
  let recentActivity: RecentActivityItem[] = [];
  let skillCategories: SkillCategoryItem[] = [];
  let featuredProjects: ProjectSummaryItem[] = [];
  let journeyData: JourneyData | null = null;
  let featuredBlog: BlogSummaryItem | null = null;
  let recentBlogs: BlogSummaryItem[] = [];

  try {
    const [p, edu, act, sk, proj, jrny, blg] = await Promise.all([
      getCachedProfile(),
      getCachedEducations(),
      getCachedRecentActivity(),
      getCachedSkills(),
      getCachedFeaturedProjects(),
      getCachedJourney(),
      getCachedHomeBlogs(),
    ]);
    profile = p;
    educations = edu;
    recentActivity = act;
    skillCategories = sk;
    featuredProjects = proj.map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      summary: item.summary,
      category: item.category,
      repoUrl: item.repoUrl,
      liveUrl: item.liveUrl,
      coverUrl: item.coverMedia?.url ?? null,
      coverAlt: item.coverMedia?.alt ?? null,
      techs: item.techs.map((t) => t.name),
    }));
    const hasAnyJourney =
      jrny.achievements.length > 0 ||
      jrny.certifications.length > 0 ||
      jrny.workshops.length > 0 ||
      jrny.volunteerings.length > 0;
    if (hasAnyJourney) {
      journeyData = {
        achievements: jrny.achievements.map((a) => ({
          id: a.id,
          slug: a.slug,
          title: a.title,
          organization: a.organization,
          date: a.date.toISOString(),
          description: a.description,
          awardDetails: a.awardDetails,
          imageUrl: a.imageMedia?.url ?? null,
        })),
        certifications: jrny.certifications.map((c) => ({
          id: c.id,
          slug: c.slug,
          name: c.name,
          issuer: c.issuer,
          issueDate: c.issueDate.toISOString(),
          expiryDate: c.expiryDate ? c.expiryDate.toISOString() : null,
          credentialUrl: c.credentialUrl,
          imageUrl: c.imageMedia?.url ?? null,
        })),
        workshops: jrny.workshops.map((w) => ({
          id: w.id,
          slug: w.slug,
          name: w.name,
          organizer: w.organizer,
          date: w.date.toISOString(),
          location: w.location,
          topics: w.topics,
          imageUrl: w.images[0]?.media.url ?? null,
        })),
        volunteerings: jrny.volunteerings.map((v) => ({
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
    }

    if (blg.featured) {
      featuredBlog = {
        id: blg.featured.id,
        slug: blg.featured.slug,
        title: blg.featured.title,
        excerpt: blg.featured.excerpt,
        categoryName: blg.featured.category.name,
        categorySlug: blg.featured.category.slug,
        coverUrl: blg.featured.coverMedia?.url ?? null,
        coverAlt: blg.featured.coverMedia?.alt ?? null,
        readingMinutes: blg.featured.readingMinutes,
        publishedAt: blg.featured.publishedAt
          ? blg.featured.publishedAt.toISOString()
          : null,
        featured: blg.featured.featured,
        tags: blg.featured.tags.map((t) => ({ name: t.tag.name, slug: t.tag.slug })),
      };
    }

    recentBlogs = blg.recent.map((post) => ({
      id: post.id,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      categoryName: post.category.name,
      categorySlug: post.category.slug,
      coverUrl: post.coverMedia?.url ?? null,
      coverAlt: post.coverMedia?.alt ?? null,
      readingMinutes: post.readingMinutes,
      publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
      featured: post.featured,
      tags: post.tags.map((t) => ({ name: t.tag.name, slug: t.tag.slug })),
    }));
  } catch {
    profile = null;
    educations = [];
    recentActivity = [];
    skillCategories = [];
    featuredProjects = [];
    journeyData = null;
    featuredBlog = null;
    recentBlogs = [];
  }

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile?.fullName ?? "Dasun",
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    sameAs: [
      profile?.github ?? "https://github.com/yourusername",
      profile?.linkedin ?? "https://linkedin.com/in/yourusername",
    ],
    jobTitle: "Software Engineering Undergraduate",
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Sabaragamuwa University of Sri Lanka",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <HeroSection
        fullName={profile?.fullName ?? "Dasun"}
        headline={profile?.headline ?? "software · devops · cloud"}
        intro={
          profile?.intro ??
          "Software Engineering undergraduate at Sabaragamuwa University of Sri Lanka, building full-stack software and exploring DevOps and cloud engineering."
        }
        githubUrl={profile?.github ?? "https://github.com/yourusername"}
        email={profile?.email ?? "hello@yourdomain.dev"}
        phone={process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+94 77 000 0000"}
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
      <ProjectsSection
        projects={
          featuredProjects.length > 0 ? featuredProjects : DEFAULT_PROJECTS
        }
      />
      <JourneySection data={journeyData ?? DEFAULT_JOURNEY} />
      <BlogsSection
        featured={featuredBlog ?? DEFAULT_FEATURED_BLOG}
        recent={recentBlogs.length > 0 ? recentBlogs : DEFAULT_RECENT_BLOGS}
      />
      <ContactSection
        email={profile?.email ?? "hello@yourdomain.dev"}
        githubUrl={profile?.github ?? "https://github.com/yourusername"}
        linkedinUrl={profile?.linkedin ?? "https://linkedin.com/in/yourusername"}
      />
    </>
  );
}
