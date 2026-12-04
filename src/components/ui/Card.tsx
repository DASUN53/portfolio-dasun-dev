import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-xl border border-border-strong bg-surface p-6 shadow-[var(--shadow-card)]",
          interactive &&
            "transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(76,195,138,0.32)] hover:shadow-[0_8px_32px_rgba(191,196,206,0.09)]",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";
