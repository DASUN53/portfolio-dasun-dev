import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeStatus =
  | "PUBLISHED"
  | "DRAFT"
  | "UNREAD"
  | "READ"
  | "ARCHIVED";

const statusStyles: Record<BadgeStatus, { label: string; classes: string; dot?: string }> = {
  PUBLISHED: {
    label: "Published",
    classes: "border-silver/50 bg-elevated text-text",
    dot: "bg-silver",
  },
  DRAFT: {
    label: "Draft",
    classes: "border-border bg-surface-2 text-text-2",
    dot: "bg-text-muted",
  },
  UNREAD: {
    label: "Unread",
    classes: "border-silver/60 bg-elevated text-text",
    dot: "bg-white",
  },
  READ: {
    label: "Read",
    classes: "border-border bg-surface-2 text-text-2",
  },
  ARCHIVED: {
    label: "Archived",
    classes: "border-border bg-surface text-text-muted",
  },
};

export interface StatusBadgeProps {
  status: BadgeStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusStyles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider",
        config.classes,
        className
      )}
    >
      {config.dot ? (
        <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", config.dot)} />
      ) : null}
      {config.label}
    </span>
  );
}
