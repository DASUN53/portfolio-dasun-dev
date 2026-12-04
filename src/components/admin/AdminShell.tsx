"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { logoutAction } from "@/lib/actions/admin";
import { cn } from "@/lib/utils";

const ADMIN_NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/profile", label: "Profile" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/education", label: "Education" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/achievements", label: "Achievements" },
  { href: "/admin/certifications", label: "Certifications" },
  { href: "/admin/workshops", label: "Workshops" },
  { href: "/admin/volunteering", label: "Volunteering" },
  { href: "/admin/blogs", label: "Blogs" },
  { href: "/admin/activities", label: "Recent Activities" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminShell({
  children,
  adminName,
  unreadCount,
}: {
  children: React.ReactNode;
  adminName: string;
  unreadCount: number;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#0d0d0d] px-3 py-5">
      <div>
        <div className="flex items-center justify-between px-3 pb-5">
          <Link
            href="/admin/dashboard"
            className="font-mono text-base font-semibold tracking-tight text-text"
          >
            /admin
          </Link>
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setDrawerOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-2 hover:text-text lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex flex-col gap-0.5">
          {ADMIN_NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-elevated font-medium text-text"
                    : "text-text-2 hover:bg-surface hover:text-text"
                )}
              >
                <span>{item.label}</span>
                {item.href === "/admin/messages" && unreadCount > 0 ? (
                  <span className="rounded-full bg-silver-btn px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#090909]">
                    {unreadCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 border-t border-border pt-4 flex flex-col gap-1">
        <div className="px-3 py-1 font-mono text-[11px] text-text-2">
          Signed in as <span className="text-silver">{adminName}</span>
        </div>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-text-2 hover:bg-surface hover:text-text"
        >
          <span>View portfolio</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-text-2 hover:bg-surface hover:text-text cursor-pointer"
          >
            <span>Sign out</span>
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg text-text flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-56 lg:shrink-0 lg:border-r lg:border-border">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {navContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/75"
          />
          <aside className="relative z-10 w-64 border-r border-border bg-[#0d0d0d] overflow-y-auto">
            {navContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center justify-between border-b border-border bg-[#0d0d0d] px-4 py-3 lg:hidden">
          <button
            type="button"
            aria-label="Open admin menu"
            onClick={() => setDrawerOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-surface text-text-2 hover:text-text cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="font-mono text-sm font-semibold text-text">
            /admin
          </span>
          <span className="w-9" />
        </div>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
