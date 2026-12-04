import Link from "next/link";

export const instant = false;
import { Card, StatusBadge } from "@/components/ui";
import { db } from "@/lib/db";

function formatShortDate(date: Date): string {
  return date
    .toLocaleDateString("en-US", { month: "short", year: "numeric" })
    .toUpperCase();
}

export default async function AdminDashboardPage() {
  const [
    projectsCount,
    achievementsCount,
    certificationsCount,
    blogsCount,
    workshopsCount,
    volunteeringCount,
    recentProjects,
    recentBlogs,
    recentCertifications,
    recentWorkshops,
    recentAchievements,
    latestMessages,
  ] = await Promise.all([
    db.project.count(),
    db.achievement.count(),
    db.certification.count(),
    db.blogPost.count(),
    db.workshop.count(),
    db.volunteering.count(),
    db.project.findMany({ orderBy: { updatedAt: "desc" }, take: 3 }),
    db.blogPost.findMany({ orderBy: { updatedAt: "desc" }, take: 3 }),
    db.certification.findMany({ orderBy: { updatedAt: "desc" }, take: 2 }),
    db.workshop.findMany({ orderBy: { updatedAt: "desc" }, take: 2 }),
    db.achievement.findMany({ orderBy: { updatedAt: "desc" }, take: 2 }),
    db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const stats = [
    { label: "Projects", value: projectsCount, href: "/admin/projects" },
    { label: "Achievements", value: achievementsCount, href: "/admin/achievements" },
    { label: "Certifications", value: certificationsCount, href: "/admin/certifications" },
    { label: "Blogs", value: blogsCount, href: "/admin/blogs" },
    { label: "Workshops", value: workshopsCount, href: "/admin/workshops" },
    { label: "Volunteering", value: volunteeringCount, href: "/admin/volunteering" },
  ];

  const recentContent = [
    ...recentProjects.map((p) => ({
      id: `p-${p.id}`,
      title: p.title,
      type: "Project",
      date: p.updatedAt,
      status: p.status,
      href: "/admin/projects",
    })),
    ...recentBlogs.map((b) => ({
      id: `b-${b.id}`,
      title: b.title,
      type: "Blog",
      date: b.updatedAt,
      status: b.status,
      href: "/admin/blogs",
    })),
    ...recentCertifications.map((c) => ({
      id: `c-${c.id}`,
      title: c.name,
      type: "Certification",
      date: c.updatedAt,
      status: c.status,
      href: "/admin/certifications",
    })),
    ...recentWorkshops.map((w) => ({
      id: `w-${w.id}`,
      title: w.name,
      type: "Workshop",
      date: w.updatedAt,
      status: w.status,
      href: "/admin/workshops",
    })),
    ...recentAchievements.map((a) => ({
      id: `a-${a.id}`,
      title: a.title,
      type: "Achievement",
      date: a.updatedAt,
      status: a.status,
      href: "/admin/achievements",
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 6);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-text-2">
            Overview of your portfolio content
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/activities"
            className="rounded-full border border-border-strong bg-surface px-4 py-2 text-xs text-text-2 hover:border-silver/50 hover:text-text"
          >
            Search content...
          </Link>
          <Link
            href="/admin/projects"
            className="inline-flex h-9 items-center rounded-full bg-silver-btn px-4 text-xs font-medium text-[#090909] shadow-[var(--shadow-silver-btn)] hover:bg-white"
          >
            + New project
          </Link>
        </div>
      </div>

      {/* 6 Stat Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card interactive className="p-5">
              <p className="text-xs text-text-2">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold text-text">
                {stat.value}
              </p>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Content + Latest Messages */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-0 overflow-hidden lg:col-span-8">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-sm font-semibold text-text">Recent content</h2>
          </div>
          {recentContent.length > 0 ? (
            <div className="divide-y divide-border overflow-x-auto">
              {recentContent.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[1.8fr_1fr_1fr_1fr_auto] items-center gap-4 px-6 py-3.5 text-sm min-w-[540px]"
                >
                  <span className="truncate font-medium text-text">
                    {item.title}
                  </span>
                  <span className="text-xs text-text-2">{item.type}</span>
                  <span className="font-mono text-xs text-text-2">
                    {formatShortDate(item.date)}
                  </span>
                  <div>
                    <StatusBadge status={item.status} />
                  </div>
                  <Link
                    href={item.href}
                    className="font-mono text-xs text-silver hover:text-text"
                  >
                    Edit
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-10 text-center text-sm text-text-2">
              No content yet. Start by creating a project or blog post.
            </div>
          )}
        </Card>

        <Card className="p-0 overflow-hidden lg:col-span-4">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 className="text-sm font-semibold text-text">Latest messages</h2>
            <Link
              href="/admin/messages"
              className="font-mono text-xs text-silver hover:text-text"
            >
              View all
            </Link>
          </div>
          {latestMessages.length > 0 ? (
            <div className="divide-y divide-border">
              {latestMessages.map((msg) => (
                <Link
                  key={msg.id}
                  href="/admin/messages"
                  className="block px-6 py-4 transition-colors hover:bg-surface-2/70"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-text">
                      {msg.name}
                    </span>
                    {msg.status === "UNREAD" ? (
                      <span
                        aria-label="Unread"
                        className="h-1.5 w-1.5 rounded-full bg-silver"
                      />
                    ) : null}
                  </div>
                  <p className="mt-1 truncate text-xs text-text-2">
                    {msg.subject} — {msg.body}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="px-6 py-10 text-center text-sm text-text-2">
              No contact messages yet.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
