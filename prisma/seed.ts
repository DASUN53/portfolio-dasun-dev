import "dotenv/config";
import { hash } from "@node-rs/argon2";
import { db } from "../src/lib/db";
import { ContentStatus, ProjectCategory } from "../src/generated/prisma/client";

function computeReadingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL ?? "admin@dasun.dev";
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  const passwordHash = await hash(password, {
    algorithm: 2, // Argon2id
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  await db.adminUser.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash,
      name: "Dasun",
    },
  });
}

async function seedProfileAndSocials() {
  const existingProfile = await db.profile.findFirst();
  if (!existingProfile) {
    // SAMPLE
    await db.profile.create({
      data: {
        fullName: "Dasun",
        headline: "SOFTWARE · DEVOPS · CLOUD",
        intro:
          "Software Engineering undergraduate at Sabaragamuwa University of Sri Lanka, building resilient web systems, CI/CD pipelines, and cloud infrastructure.",
        aboutParagraphs: [
          "I'm a Software Engineering undergraduate at Sabaragamuwa University of Sri Lanka with a strong focus on full-stack engineering, DevOps automation, and cloud-native infrastructure.",
          "I enjoy bridging the gap between application code and production operations — from designing clean TypeScript APIs and PostgreSQL schemas to containerizing workloads and automating deployments.",
          "Outside coursework, I build open-source projects, participate in university hackathons, and write technical notes on Docker, Git workflows, and cloud architecture.",
        ],
        location: "Sri Lanka",
        email: "hello@yourdomain.dev",
        github: "https://github.com/yourusername",
        linkedin: "https://linkedin.com/in/yourusername",
        openToWork: true,
        openToWorkText: "Open to internships & collaborations",
      },
    });
  }

  const socials = [
    { label: "GitHub", url: "https://github.com/yourusername", icon: "github", sortOrder: 1 },
    { label: "LinkedIn", url: "https://linkedin.com/in/yourusername", icon: "linkedin", sortOrder: 2 },
    { label: "Email", url: "mailto:hello@yourdomain.dev", icon: "mail", sortOrder: 3 },
  ];

  const existingSocialCount = await db.socialLink.count();
  if (existingSocialCount === 0) {
    // SAMPLE
    await db.socialLink.createMany({ data: socials });
  }
}

async function seedEducation() {
  const count = await db.education.count();
  if (count > 0) return;

  // SAMPLE
  await db.education.createMany({
    data: [
      {
        institution: "Sabaragamuwa University of Sri Lanka",
        qualification: "BSc (Hons) in Software Engineering",
        startYear: "[YEAR]",
        endYear: null,
        isCurrent: true,
        location: "Belihuloya, Sri Lanka",
        description:
          "Focusing on software architecture, distributed systems, cloud computing, and DevOps practices.",
        sortOrder: 1,
      },
      {
        institution: "[School Name]",
        qualification: "G.C.E. Advanced Level — Physical Science Stream",
        startYear: "[YEAR]",
        endYear: "[YEAR]",
        isCurrent: false,
        location: "Sri Lanka",
        description: "Combined Mathematics, Physics, and Chemistry / ICT.",
        sortOrder: 2,
      },
      {
        institution: "[School Name]",
        qualification: "G.C.E. Ordinary Level",
        startYear: "[YEAR]",
        endYear: "[YEAR]",
        isCurrent: false,
        location: "Sri Lanka",
        description: "Completed secondary education with distinctions.",
        sortOrder: 3,
      },
    ],
  });
}

async function seedSkills() {
  const categories = [
    {
      name: "Languages",
      sortOrder: 1,
      skills: [
        { name: "TypeScript", isLearning: false, sortOrder: 1 },
        { name: "JavaScript", isLearning: false, sortOrder: 2 },
        { name: "Python", isLearning: false, sortOrder: 3 },
        { name: "Java", isLearning: false, sortOrder: 4 },
        { name: "Bash", isLearning: false, sortOrder: 5 },
        { name: "Go", isLearning: true, sortOrder: 6 },
      ],
    },
    {
      name: "Frontend",
      sortOrder: 2,
      skills: [
        { name: "Next.js", isLearning: false, sortOrder: 1 },
        { name: "React", isLearning: false, sortOrder: 2 },
        { name: "Tailwind CSS", isLearning: false, sortOrder: 3 },
        { name: "HTML / CSS", isLearning: false, sortOrder: 4 },
      ],
    },
    {
      name: "Backend",
      sortOrder: 3,
      skills: [
        { name: "Node.js", isLearning: false, sortOrder: 1 },
        { name: "Next.js Route Handlers", isLearning: false, sortOrder: 2 },
        { name: "Prisma ORM", isLearning: false, sortOrder: 3 },
        { name: "REST APIs", isLearning: false, sortOrder: 4 },
      ],
    },
    {
      name: "DevOps and Automation",
      sortOrder: 4,
      skills: [
        { name: "Docker", isLearning: false, sortOrder: 1 },
        { name: "GitHub Actions", isLearning: false, sortOrder: 2 },
        { name: "Linux", isLearning: false, sortOrder: 3 },
        { name: "Nginx / Caddy", isLearning: false, sortOrder: 4 },
        { name: "Terraform", isLearning: true, sortOrder: 5 },
      ],
    },
    {
      name: "Cloud",
      sortOrder: 5,
      skills: [
        { name: "AWS (EC2, S3, IAM)", isLearning: false, sortOrder: 1 },
        { name: "Cloudflare R2 / DNS", isLearning: false, sortOrder: 2 },
        { name: "Kubernetes", isLearning: true, sortOrder: 3 },
      ],
    },
    {
      name: "Databases",
      sortOrder: 6,
      skills: [
        { name: "PostgreSQL", isLearning: false, sortOrder: 1 },
        { name: "MySQL", isLearning: false, sortOrder: 2 },
        { name: "Redis", isLearning: true, sortOrder: 3 },
      ],
    },
    {
      name: "Tools and Platforms",
      sortOrder: 7,
      skills: [
        { name: "Git & GitHub", isLearning: false, sortOrder: 1 },
        { name: "VS Code", isLearning: false, sortOrder: 2 },
        { name: "Postman", isLearning: false, sortOrder: 3 },
        { name: "Figma", isLearning: false, sortOrder: 4 },
      ],
    },
  ];

  for (const cat of categories) {
    // SAMPLE
    const createdCat = await db.skillCategory.upsert({
      where: { name: cat.name },
      update: { sortOrder: cat.sortOrder },
      create: { name: cat.name, sortOrder: cat.sortOrder },
    });

    const existingSkills = await db.skill.count({
      where: { categoryId: createdCat.id },
    });
    if (existingSkills === 0) {
      await db.skill.createMany({
        data: cat.skills.map((s) => ({
          ...s,
          categoryId: createdCat.id,
        })),
      });
    }
  }
}

async function seedProjects() {
  const projects = [
    {
      slug: "certifyme",
      title: "CertifyMe",
      summary:
        "Digital certificate issuance and instant cryptographic verification platform for university events and workshops.",
      description:
        "## Overview\n\nCertifyMe streamlines generating, signing, and verifying digital certificates for campus clubs and workshops.\n\n### Key Features\n- Bulk CSV recipient import and PDF generation\n- Public verification links with QR codes\n- Role-based organizer dashboard",
      category: ProjectCategory.FULLSTACK,
      status: ContentStatus.PUBLISHED,
      featured: true,
      repoUrl: "https://github.com/yourusername/certifyme",
      liveUrl: null,
      publishedAt: new Date("2026-09-15T00:00:00Z"),
      sortOrder: 1,
      techs: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Docker"],
    },
    {
      slug: "esports-hub",
      title: "E-Sports Hub",
      summary:
        "Tournament bracket manager, team registration portal, and live match scoreboard built for university e-sports.",
      description:
        "## Overview\n\nA full-stack tournament management platform supporting multi-game brackets, team rosters, and real-time match updates.\n\n### Highlights\n- Automated bracket progression\n- Team & player profile management\n- Containerized deployment with GitHub Actions",
      category: ProjectCategory.FULLSTACK,
      status: ContentStatus.PUBLISHED,
      featured: true,
      repoUrl: "https://github.com/yourusername/esports-hub",
      liveUrl: null,
      publishedAt: new Date("2026-07-20T00:00:00Z"),
      sortOrder: 2,
      techs: ["React", "Node.js", "PostgreSQL", "Tailwind CSS", "GitHub Actions"],
    },
    {
      slug: "onewadak-lk",
      title: "onewadak.lk",
      summary:
        "Local task and micro-service marketplace connecting skilled freelancers with quick everyday jobs in Sri Lanka.",
      description:
        "## Overview\n\nonewadak.lk helps users post short-term tasks and hire verified local freelancers quickly.\n\n### Architecture\n- Modular Next.js App Router backend\n- Object storage for task attachments\n- Automated CI pipeline with smoke tests",
      category: ProjectCategory.CLOUD,
      status: ContentStatus.PUBLISHED,
      featured: true,
      repoUrl: "https://github.com/yourusername/onewadak",
      liveUrl: "https://onewadak.lk",
      publishedAt: new Date("2026-05-10T00:00:00Z"),
      sortOrder: 3,
      techs: ["Next.js", "TypeScript", "AWS S3", "PostgreSQL", "Docker"],
    },
    {
      slug: "infra-starter-kit",
      title: "Infra Starter Kit",
      summary:
        "Production-ready Docker Compose + Caddy + automated PostgreSQL backup template for indie web apps.",
      description:
        "## Overview\n\nA reusable DevOps starter kit for deploying containerized Next.js apps with automatic TLS and scheduled database backups.",
      category: ProjectCategory.DEVOPS,
      status: ContentStatus.DRAFT,
      featured: false,
      repoUrl: "https://github.com/yourusername/infra-starter-kit",
      liveUrl: null,
      publishedAt: null,
      sortOrder: 4,
      techs: ["Docker", "Caddy", "PostgreSQL", "Bash", "GitHub Actions"],
    },
  ];

  for (const proj of projects) {
    // SAMPLE
    const { techs, ...data } = proj;
    const saved = await db.project.upsert({
      where: { slug: proj.slug },
      update: {},
      create: data,
    });

    const existingTechCount = await db.projectTech.count({
      where: { projectId: saved.id },
    });
    if (existingTechCount === 0) {
      await db.projectTech.createMany({
        data: techs.map((name, idx) => ({
          projectId: saved.id,
          name,
          sortOrder: idx + 1,
        })),
      });
    }
  }
}

async function seedJourney() {
  // SAMPLE Achievements
  const achievements = [
    {
      slug: "hackathon-finalist-2026",
      title: "Inter-University Hackathon Finalist",
      organization: "Sri Lanka Tech Summit",
      date: new Date("2026-08-12T00:00:00Z"),
      description:
        "Built a cloud-backed incident triage prototype in 24 hours with a team of four.",
      awardDetails: "Top 5 Finalist",
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-08-14T00:00:00Z"),
    },
    {
      slug: "deans-list-draft",
      title: "Academic Excellence Recognition",
      organization: "Sabaragamuwa University of Sri Lanka",
      date: new Date("2026-03-01T00:00:00Z"),
      description: "Placeholder achievement draft for testing draft status.",
      awardDetails: "Pending",
      status: ContentStatus.DRAFT,
      publishedAt: null,
    },
  ];

  for (const item of achievements) {
    await db.achievement.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }

  // SAMPLE Certifications
  const certifications = [
    {
      slug: "aws-cloud-practitioner",
      name: "AWS Certified Cloud Practitioner",
      issuer: "Amazon Web Services",
      issueDate: new Date("2026-06-15T00:00:00Z"),
      credentialUrl: "https://aws.amazon.com/verification",
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-06-16T00:00:00Z"),
    },
    {
      slug: "docker-foundations",
      name: "Docker & Containerization Foundations",
      issuer: "Linux Foundation",
      issueDate: new Date("2026-02-10T00:00:00Z"),
      credentialUrl: "https://training.linuxfoundation.org",
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-02-12T00:00:00Z"),
    },
  ];

  for (const item of certifications) {
    await db.certification.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }

  // SAMPLE Workshops
  const workshops = [
    {
      slug: "cicd-github-actions-workshop",
      name: "CI/CD Pipelines with GitHub Actions",
      organizer: "SUSL FOSS Community",
      date: new Date("2026-08-28T00:00:00Z"),
      location: "Sabaragamuwa University",
      topics: ["GitHub Actions", "Docker Builds", "Automated Testing"],
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-08-29T00:00:00Z"),
    },
  ];

  for (const item of workshops) {
    await db.workshop.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }

  // SAMPLE Volunteering
  const volunteerings = [
    {
      slug: "ieee-student-branch-tech-lead",
      activity: "University Tech Talk Series",
      organization: "IEEE Student Branch — SUSL",
      role: "Technical Coordinator",
      date: new Date("2026-07-05T00:00:00Z"),
      description:
        "Coordinated hands-on Linux and Git sessions for first-year Software Engineering undergraduates.",
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-07-06T00:00:00Z"),
    },
  ];

  for (const item of volunteerings) {
    await db.volunteering.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }
}

async function seedBlogs() {
  const categories = [
    { name: "DevOps", slug: "devops" },
    { name: "Cloud", slug: "cloud" },
    { name: "Engineering", slug: "engineering" },
    { name: "Student Life", slug: "student-life" },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categories) {
    const saved = await db.blogCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoryMap.set(cat.slug, saved.id);
  }

  const tagNames = ["Docker", "CI/CD", "AWS", "Git", "PostgreSQL", "Linux"];
  const tagMap = new Map<string, string>();
  for (const name of tagNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const saved = await db.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
    tagMap.set(name, saved.id);
  }

  // SAMPLE 6 realistic articles
  const posts = [
    {
      slug: "docker-layers-explained-simply",
      title: "Docker Layers Explained Simply",
      excerpt:
        "How union filesystems and build caching work under the hood — and how ordering your Dockerfile cuts build times in half.",
      categorySlug: "devops",
      featured: true,
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-10-05T00:00:00Z"),
      tags: ["Docker", "Linux"],
      content: `## Why Image Layers Matter

Every instruction in a \`Dockerfile\` creates a read-only filesystem layer. When you rebuild an image, Docker reuses cached layers until it hits the first instruction whose inputs changed.

### Put Dependencies Before Source Code

\`\`\`dockerfile
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
\`\`\`

By copying \`package-lock.json\` before your \`src/\` directory, editing a React component never invalidates your \`npm ci\` layer.

### Multi-Stage Builds Keep Images Small

Use a builder stage for compiling TypeScript and Next.js, then copy only \`.next/standalone\` into a minimal runtime image running as a non-root user.`,
    },
    {
      slug: "zero-to-cicd-with-github-actions",
      title: "Zero to CI/CD with GitHub Actions",
      excerpt:
        "Setting up automated linting, typechecking, PostgreSQL integration tests, and Docker builds on every pull request.",
      categorySlug: "devops",
      featured: false,
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-09-22T00:00:00Z"),
      tags: ["CI/CD", "Docker", "PostgreSQL"],
      content: `## Treating CI as Your Safety Net

Manual checks break down the moment a project grows. A clean pull-request workflow verifies lint, TypeScript types, database migrations, and production builds automatically.

### Running Postgres in CI

GitHub Actions \`services:\` lets you spin up \`postgres:16-alpine\` right beside your test runner so repository tests hit a real database.`,
    },
    {
      slug: "cloud-cost-basics-for-student-projects",
      title: "Cloud Cost Basics for Student Projects",
      excerpt:
        "Practical habits for running side projects on AWS and Cloudflare without surprise bills at the end of the month.",
      categorySlug: "cloud",
      featured: false,
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-09-04T00:00:00Z"),
      tags: ["AWS"],
      content: `## Start with Budgets and Alerts

Before launching your first EC2 instance or RDS database, configure a zero-spend or low-threshold billing alarm.

### Prefer Managed Serverless Tiers or Single-VPS Compose

For student portfolios and campus tools, a single small VPS with Docker Compose and Caddy — or a free-tier Postgres + R2 bucket — keeps costs predictable.`,
    },
    {
      slug: "git-workflows-for-small-engineering-teams",
      title: "Clean Git Workflows for Small Teams",
      excerpt:
        "Feature branches, meaningful commit messages, and rebasing without breaking your teammates' local history.",
      categorySlug: "engineering",
      featured: false,
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-08-18T00:00:00Z"),
      tags: ["Git"],
      content: `## Keep \`main\` Always Deployable

Every feature or fix belongs on a short-lived branch. Merge only after CI passes and at least one peer review.

### Small Commits Beat Giant Dumps

Small, focused commits make \`git bisect\` and code reviews effortless when tracking down regressions.`,
    },
    {
      slug: "postgresql-full-text-search-with-prisma",
      title: "PostgreSQL Full-Text Search with Prisma",
      excerpt:
        "Adding a generated tsvector column and GIN index in PostgreSQL for fast blog search without an external search cluster.",
      categorySlug: "engineering",
      featured: false,
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-07-30T00:00:00Z"),
      tags: ["PostgreSQL"],
      content: `## You Don't Always Need Elasticsearch

PostgreSQL includes built-in \`tsvector\` indexing and \`websearch_to_tsquery\` ranking out of the box.

### Generated Columns Keep Indexes in Sync

Using \`GENERATED ALWAYS AS (...) STORED\` ensures your search vector updates automatically on every insert or update.`,
    },
    {
      slug: "balancing-university-labs-and-side-projects",
      title: "Balancing University Labs and Side Projects",
      excerpt:
        "Lessons from studying Software Engineering at Sabaragamuwa University while shipping real-world tools on weekends.",
      categorySlug: "student-life",
      featured: false,
      status: ContentStatus.PUBLISHED,
      publishedAt: new Date("2026-06-25T00:00:00Z"),
      tags: ["Git", "Linux"],
      content: `## Ship Small, Ship Consistently

Between lectures, exams, and group assignments, time is fragmented. Breaking side projects into 45-minute milestones keeps momentum alive without burning out.`,
    },
  ];

  for (const post of posts) {
    const categoryId = categoryMap.get(post.categorySlug);
    if (!categoryId) continue;

    const existing = await db.blogPost.findUnique({ where: { slug: post.slug } });
    if (existing) continue;

    const created = await db.blogPost.create({
      data: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        categoryId,
        status: post.status,
        featured: post.featured,
        readingMinutes: computeReadingMinutes(post.content),
        publishedAt: post.publishedAt,
      },
    });

    for (const tagName of post.tags) {
      const tagId = tagMap.get(tagName);
      if (tagId) {
        await db.blogPostTag.create({
          data: { postId: created.id, tagId },
        });
      }
    }
  }
}

async function seedSettings() {
  await db.siteSetting.upsert({
    where: { key: "reduceBackgroundEffects" },
    update: {},
    create: {
      key: "reduceBackgroundEffects",
      value: false,
    },
  });
}

async function main() {
  await seedAdmin();
  await seedProfileAndSocials();
  await seedEducation();
  await seedSkills();
  await seedProjects();
  await seedJourney();
  await seedBlogs();
  await seedSettings();
  console.log("Database seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
