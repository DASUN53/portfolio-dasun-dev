import * as React from "react";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function FormField({
  id,
  label,
  error,
  hint,
  required,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="font-mono text-xs uppercase tracking-[0.12em] text-text-2"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-silver">
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-xs text-text-2">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-silver">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export const inputBaseClasses =
  "w-full rounded-lg border border-border-strong bg-surface-2 px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted transition-colors duration-150 focus:border-silver focus:outline-none focus:ring-1 focus:ring-silver disabled:cursor-not-allowed disabled:opacity-50";

export interface TextInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ className, hasError, ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={hasError ? "true" : undefined}
      className={cn(
        inputBaseClasses,
        hasError && "border-silver/80",
        className
      )}
      {...props}
    />
  )
);
TextInput.displayName = "TextInput";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError, ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={hasError ? "true" : undefined}
      className={cn(
        inputBaseClasses,
        "min-h-[120px] resize-y",
        hasError && "border-silver/80",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";
