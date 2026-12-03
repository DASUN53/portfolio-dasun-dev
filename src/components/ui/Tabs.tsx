"use client";

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
  className?: string;
}

export function Tabs({
  items,
  activeId,
  onChange,
  layoutId = "tabs-active-pill",
  className,
}: TabsProps) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex flex-wrap items-center gap-1.5 rounded-full border border-border-strong bg-surface p-1",
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver",
              isActive ? "text-text" : "text-text-2 hover:text-text"
            )}
          >
            {isActive ? (
              <motion.span
                layoutId={layoutId}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 rounded-full bg-elevated border border-border-strong"
              />
            ) : null}
            <span className="relative z-10 flex items-center gap-1.5">
              <span>{item.label}</span>
              {typeof item.count === "number" ? (
                <span className="font-mono text-[11px] text-text-2">
                  {item.count}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
