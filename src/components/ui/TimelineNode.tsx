import * as React from "react";
import { cn } from "@/lib/utils";

export interface TimelineNodeProps {
  active?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function TimelineNode({
  active = false,
  children,
  className,
}: TimelineNodeProps) {
  return (
    <div
      className={cn(
        "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300",
        active
          ? "border-silver bg-elevated text-text shadow-[var(--shadow-silver-btn)] scale-100"
          : "border-border-strong bg-surface text-text-2 scale-95",
        className
      )}
    >
      {children}
    </div>
  );
}
