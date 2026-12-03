import * as React from "react";
import { cn } from "@/lib/utils";

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  active?: boolean;
  subtle?: boolean;
}

export function Chip({
  className,
  active = false,
  subtle = false,
  children,
  ...props
}: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs transition-colors duration-200",
        active
          ? "border-silver/60 bg-elevated text-text"
          : subtle
            ? "border-border bg-surface-2 text-text-2"
            : "border-border-strong bg-surface-2/90 text-silver",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
