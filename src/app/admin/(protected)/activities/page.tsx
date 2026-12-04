import Link from "next/link";

export const instant = false;
import { Card } from "@/components/ui";
import { getRecentActivity } from "@/lib/repositories/activity";

export default async function AdminActivitiesPage() {
  const items = await getRecentActivity(30);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Recent Activities
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Live unified feed of all published portfolio items (top 6 appear on
          the home page).
        </p>
      </div>

      <Card className="p-0 overflow-hidden">
        {items.length > 0 ? (
          <div className="divide-y divide-border overflow-x-auto">
            {items.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="grid grid-cols-[1fr_2fr_1fr_auto] items-center gap-4 px-6 py-3.5 text-sm min-w-[540px]"
              >
                <span className="font-mono text-xs text-silver">
                  {item.type}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium text-text">{item.title}</p>
                  <p className="truncate text-xs text-text-2">{item.summary}</p>
                </div>
                <span className="font-mono text-xs text-text-2">
                  {new Date(item.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <Link
                  href={`/admin/${
                    item.type === "BLOG"
                      ? "blogs"
                      : item.type === "PROJECT"
                        ? "projects"
                        : item.journeyTab ?? "dashboard"
                  }`}
                  className="font-mono text-xs text-silver hover:text-text"
                >
                  Manage
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-text-2">
            No published items yet.
          </div>
        )}
      </Card>
    </div>
  );
}
