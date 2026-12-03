import * as React from "react";
import { cn } from "@/lib/utils";
import { SectionTag } from "./SectionTag";

export interface SectionHeadingProps {
  tag?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  tag,
  title,
  subtitle,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className
      )}
    >
      {tag ? <SectionTag label={tag} /> : null}
      <h2 className="text-3xl font-semibold tracking-[-0.02em] text-text sm:text-[36px] sm:leading-[1.15]">
        {title}
      </h2>
      {subtitle ? (
        <p className="max-w-2xl text-[15px] leading-relaxed text-text-2 sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
