"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", href: "/#home" },
  { id: "about", label: "About", href: "/#about" },
  { id: "education", label: "Education", href: "/#education" },
  { id: "projects", label: "Projects", href: "/#projects" },
  { id: "skills", label: "Skills", href: "/#skills" },
  { id: "journey", label: "Journey", href: "/#journey" },
  { id: "blogs", label: "Blogs", href: "/#blogs" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export function PillNav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [activeId, setActiveId] = React.useState<string>("home");
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const menuPanelRef = React.useRef<HTMLDivElement | null>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement | null>(null);

  // Track scroll depth for pill background/border emphasis
  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Derive active item on sub-pages directly from pathname, and use scroll-spy state on home
  const currentActiveId = isHome
    ? activeId
    : pathname.startsWith("/projects")
      ? "projects"
      : pathname.startsWith("/journey")
        ? "journey"
        : pathname.startsWith("/blogs")
          ? "blogs"
          : "home";

  // IntersectionObserver scroll-spy on home page
  React.useEffect(() => {
    if (!isHome) return;

    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-42% 0px -42% 0px",
        threshold: 0,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [isHome]);

  // Mobile overlay: Escape key, body scroll lock, focus trap
  React.useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const panel = menuPanelRef.current;
    const focusables = panel
      ? Array.from(
          panel.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
      : [];
    focusables[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (e.key === "Tab" && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    setMobileOpen(false);
    if (isHome) {
      const target = document.getElementById(item.id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
        setActiveId(item.id);
      }
    }
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-[18px] z-40 flex justify-center px-4">
        {/* Desktop Floating Pill Nav */}
        <motion.nav
          aria-label="Primary navigation"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "pointer-events-auto hidden md:flex items-center justify-between rounded-full border px-2 py-1.5 w-full max-w-[780px] transition-all duration-300",
            scrolled
              ? "border-border-strong bg-[#0e0e0e]/95 shadow-[var(--shadow-silver-pill)] backdrop-blur-md"
              : "border-border-strong/70 bg-[#0e0e0e]/80 shadow-[0_0_20px_rgba(191,196,206,0.12)] backdrop-blur-sm"
          )}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentActiveId === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver",
                  isActive ? "text-text" : "text-text-2 hover:text-text"
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-full bg-elevated border border-border-strong/80"
                  />
                ) : null}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </motion.nav>

        {/* Mobile Pill Bar */}
        <div
          className={cn(
            "pointer-events-auto flex md:hidden w-full items-center justify-between rounded-full border px-4 py-2 transition-all duration-300",
            scrolled
              ? "border-border-strong bg-[#0e0e0e]/95 shadow-[var(--shadow-silver-pill)] backdrop-blur-md"
              : "border-border-strong/75 bg-[#0e0e0e]/85 backdrop-blur-sm"
          )}
        >
          <Link
            href="/#home"
            className="font-mono text-sm font-medium tracking-tight text-text"
          >
            Dasun<span className="text-silver">.dev</span>
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border-strong bg-surface text-text-2 hover:text-text cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Overlay Menu */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            ref={menuPanelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex flex-col bg-bg/98 p-6 backdrop-blur-md md:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-medium text-text">
                Dasun<span className="text-silver">.dev</span>
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => {
                  setMobileOpen(false);
                  menuButtonRef.current?.focus();
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-text-2 hover:text-text cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav
              aria-label="Mobile links"
              className="mt-10 flex flex-1 flex-col justify-center gap-3"
            >
              {NAV_ITEMS.map((item, idx) => {
                const isActive = currentActiveId === item.id;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.3 }}
                  >
                    <Link
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item)}
                      className={cn(
                        "flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2 text-2xl font-semibold transition-colors",
                        isActive
                          ? "bg-elevated text-text"
                          : "text-text-2 hover:text-text"
                      )}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-silver">
                        0{idx + 1}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
