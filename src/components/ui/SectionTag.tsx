import * as React from "react";
import { cn } from "@/lib/utils";

export interface SectionTagProps extends React.HTMLAttributes<HTMLSpanElement> {
  label: string;
}

export function SectionTag({ label, className, ...props }: SectionTagProps) {
  return (
    <span
      className={cn(
        "inline-block font-mono text-xs tracking-[0.14em] text-text-2",
        className
      )}
      {...props}
    >
      {`<${label}>`}
    </span>
  );
}
