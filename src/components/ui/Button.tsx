import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "outline" | "ghost" | "icon";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-silver-btn text-[#090909] font-medium shadow-[var(--shadow-silver-btn)] hover:bg-white hover:shadow-[0_0_28px_rgba(191,196,206,0.5)] hover:-translate-y-0.5 active:translate-y-0",
  outline:
    "border border-border-strong bg-surface/80 text-text hover:border-silver/60 hover:bg-elevated/80 hover:-translate-y-0.5 active:translate-y-0",
  ghost:
    "text-text-2 hover:text-text hover:bg-elevated/60",
  icon:
    "border border-border-strong bg-surface text-text-2 hover:text-text hover:border-silver/50 hover:bg-elevated",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs rounded-full gap-1.5",
  md: "h-11 px-5 text-sm rounded-full gap-2",
  lg: "h-12 px-6 text-sm rounded-full gap-2",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      type = "button",
      children,
      ...props
    },
    ref
  ) => {
    const isIcon = variant === "icon";
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap transition-all duration-200 cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
          "disabled:pointer-events-none disabled:opacity-50",
          variantClasses[variant],
          isIcon ? "h-10 w-10 rounded-full p-0" : sizeClasses[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
