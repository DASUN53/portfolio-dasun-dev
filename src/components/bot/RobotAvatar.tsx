"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface RobotAvatarProps {
  mood?: "idle" | "happy" | "thinking" | "dizzy";
  waving?: boolean;
  walking?: boolean;
  facing?: "left" | "right";
  size?: "sm" | "md";
  className?: string;
}

export function RobotAvatar({
  mood = "idle",
  waving = false,
  walking = false,
  facing = "right",
  size = "md",
  className,
}: RobotAvatarProps) {
  const dims = size === "sm" ? "h-8 w-8" : "h-12 w-12";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn(
        dims,
        "select-none transition-transform duration-300",
        !walking && "bot-float",
        facing === "left" && "-scale-x-100",
        className
      )}
    >
      <defs>
        <linearGradient id="bot-body" x1="12" y1="8" x2="52" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f4f6f9" />
          <stop offset="100%" stopColor="#bfc4ce" />
        </linearGradient>
        <filter id="bot-eye-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Antenna */}
      <line x1="32" y1="6" x2="32" y2="13" stroke="#bfc4ce" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="5.5" r="2.8" fill="#60a5fa" filter="url(#bot-eye-glow)" />

      {/* Left ear / side pod */}
      <rect x="7" y="24" width="5" height="12" rx="2.5" fill="#9ca3af" />
      {/* Right waving arm */}
      <g className={cn(waving && "bot-wave origin-[52px_32px]")}>
        <rect x="52" y="24" width="5" height="12" rx="2.5" fill="#9ca3af" />
      </g>

      {/* Head / Body */}
      <rect x="12" y="13" width="40" height="34" rx="14" fill="url(#bot-body)" stroke="#e5e7eb" strokeWidth="1.2" />

      {/* Visor */}
      <rect x="17" y="20" width="30" height="16" rx="7" fill="#0f172a" />

      {/* Glowing Blue Eyes */}
      <g className="bot-blink origin-[32px_28px]" filter="url(#bot-eye-glow)">
        {mood === "dizzy" ? (
          <>
            <path d="M22.5 25.5 L26.5 29.5 M26.5 25.5 L22.5 29.5" stroke="#f87171" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M37.5 25.5 L41.5 29.5 M41.5 25.5 L37.5 29.5" stroke="#f87171" strokeWidth="2.2" strokeLinecap="round" />
          </>
        ) : mood === "happy" ? (
          <>
            <path d="M22 28.5 Q24.5 25 27 28.5" stroke="#60a5fa" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M37 28.5 Q39.5 25 42 28.5" stroke="#60a5fa" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="24.5" cy="27.5" r={mood === "thinking" ? 2.4 : 3} fill="#60a5fa" />
            <circle cx="39.5" cy="27.5" r={mood === "thinking" ? 2.4 : 3} fill="#60a5fa" />
          </>
        )}
      </g>

      {/* Friendly small smile */}
      <path
        d={mood === "thinking" ? "M29 33 H35" : "M28.5 32.5 Q32 35 35.5 32.5"}
        stroke="#93c5fd"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />

      {/* Little walking feet */}
      <rect
        x="21"
        y="46"
        width="7"
        height="5"
        rx="2.5"
        fill="#9ca3af"
        className={cn(walking && "bot-step-l")}
      />
      <rect
        x="36"
        y="46"
        width="7"
        height="5"
        rx="2.5"
        fill="#9ca3af"
        className={cn(walking && "bot-step-r")}
      />

      {/* Base / hover shadow */}
      <ellipse cx="32" cy="56" rx="12" ry="2.4" fill="#60a5fa" fillOpacity="0.18" />
    </svg>
  );
}
