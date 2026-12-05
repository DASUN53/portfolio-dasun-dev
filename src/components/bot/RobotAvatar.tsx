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
  const dims = size === "sm" ? "h-9 w-8" : "h-14 w-12";

  return (
    <svg
      viewBox="0 0 80 96"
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
        <radialGradient id="chibi-white" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#e5e7eb" />
          <stop offset="100%" stopColor="#b6beca" />
        </radialGradient>
        <linearGradient id="chibi-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <filter id="chibi-glow" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="1.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="40" cy="91" rx={walking ? "20" : "18"} ry="3.2" fill="#38bdf8" fillOpacity="0.22" />

      <g className={cn(walking && "bot-walk-body origin-[40px_70px]")}>
        {/* Left Leg + Boot (pivots from hip) */}
        <g className={cn(walking && "bot-step-l origin-[31.5px_68px]")}>
          <rect x="27" y="67" width="9" height="14" rx="4.5" fill="url(#chibi-white)" stroke="#9ca3af" strokeWidth="0.8" />
          <rect x="27" y="77" width="9" height="2" rx="1" fill="#38bdf8" filter="url(#chibi-glow)" />
          <path d="M24 81 C24 79 38 79 38 83 L38 87 C38 88 24 88 24 86 Z" fill="url(#chibi-white)" stroke="#374151" strokeWidth="1" />
          <ellipse cx="31" cy="82.5" rx="4" ry="2" fill="url(#chibi-blue)" />
        </g>

        {/* Right Leg + Boot (pivots from hip) */}
        <g className={cn(walking && "bot-step-r origin-[48.5px_68px]")}>
          <rect x="44" y="67" width="9" height="14" rx="4.5" fill="url(#chibi-white)" stroke="#9ca3af" strokeWidth="0.8" />
          <rect x="44" y="77" width="9" height="2" rx="1" fill="#38bdf8" filter="url(#chibi-glow)" />
          <path d="M42 83 C42 79 56 79 56 81 L56 86 C56 88 42 88 42 87 Z" fill="url(#chibi-white)" stroke="#374151" strokeWidth="1" />
          <ellipse cx="49" cy="82.5" rx="4" ry="2" fill="url(#chibi-blue)" />
        </g>

        {/* Left Arm (pivots from shoulder) */}
        <g className={cn(walking && "bot-arm-l origin-[24px_54px]")}>
          <circle cx="24" cy="54" r="3.5" fill="url(#chibi-blue)" />
          <rect x="17" y="54" width="6.5" height="13" rx="3.2" transform="rotate(14 20 54)" fill="url(#chibi-white)" stroke="#9ca3af" strokeWidth="0.8" />
          <circle cx="17.5" cy="67" r="3" fill="#1f2937" />
        </g>

        {/* Torso */}
        <rect x="25" y="49" width="30" height="22" rx="10" fill="url(#chibi-white)" stroke="#cbd5e1" strokeWidth="1" />
        <rect x="36" y="49" width="8" height="3" rx="1.5" fill="#38bdf8" />
        <rect x="43" y="56" width="6" height="4.5" rx="1" fill="none" stroke="#64748b" strokeWidth="0.9" />
        <circle cx="33" cy="58" r="1" fill="#f97316" />
        <circle cx="36" cy="60" r="1" fill="#f97316" />
        <circle cx="33" cy="61.5" r="0.9" fill="#64748b" />

        {/* Right Arm (waves when greeting/happy, swings when walking) */}
        <g className={cn(waving ? "bot-wave origin-[56px_54px]" : walking && "bot-arm-r origin-[56px_54px]")}>
          <circle cx="56" cy="54" r="3.5" fill="url(#chibi-blue)" />
          <rect x="56.5" y="52" width="6.5" height="13" rx="3.2" transform="rotate(-24 58 54)" fill="url(#chibi-white)" stroke="#9ca3af" strokeWidth="0.8" />
          <circle cx="63" cy="64" r="3" fill="#1f2937" />
        </g>

        {/* Side Headphone / Ear Pods */}
        <rect x="8" y="18" width="9" height="22" rx="4.5" fill="#0f172a" />
        <rect x="10" y="20" width="5" height="18" rx="2.5" fill="url(#chibi-blue)" />
        <rect x="63" y="18" width="9" height="22" rx="4.5" fill="#0f172a" />
        <rect x="65" y="20" width="5" height="18" rx="2.5" fill="url(#chibi-blue)" />

        {/* Big Chibi Head */}
        <rect x="13" y="6" width="54" height="44" rx="20" fill="url(#chibi-white)" stroke="#cbd5e1" strokeWidth="1.2" />

        {/* Blue Top Crest */}
        <path d="M23 11 Q40 5 57 11 Q53 15 40 14 Q27 15 23 11 Z" fill="url(#chibi-blue)" />

        {/* Eyebrows */}
        <path d="M23 20 Q28 17.5 33 19.5" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <path d="M47 19.5 Q52 17.5 57 20" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" fill="none" />

        {/* Eyes */}
        <g className="bot-blink origin-[40px_28px]">
          {mood === "dizzy" ? (
            <>
              <path d="M25 25 L32 32 M32 25 L25 32" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M48 25 L55 32 M55 25 L48 32" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : mood === "happy" ? (
            <>
              <path d="M24 29.5 Q28.5 23.5 33 29.5" stroke="#0284c7" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              <path d="M47 29.5 Q51.5 23.5 56 29.5" stroke="#0284c7" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <>
              <circle cx="28.5" cy="28.5" r="7" fill="#38bdf8" filter="url(#chibi-glow)" />
              <circle cx="28.5" cy="28.5" r="4.8" fill="#090d16" />
              <circle cx="26.8" cy="26.5" r="1.7" fill="#ffffff" />
              <circle cx="30.4" cy="30.2" r="0.8" fill="#bae6fd" />

              <circle cx="51.5" cy="28.5" r="7" fill="#38bdf8" filter="url(#chibi-glow)" />
              <circle cx="51.5" cy="28.5" r="4.8" fill="#090d16" />
              <circle cx="49.8" cy="26.5" r="1.7" fill="#ffffff" />
              <circle cx="53.4" cy="30.2" r="0.8" fill="#bae6fd" />
            </>
          )}
        </g>

        {/* Friendly Smile */}
        <path
          d={
            mood === "dizzy"
              ? "M36 41 Q40 38.5 44 41"
              : "M34.5 38.5 Q40 43.5 45.5 38.5 Z"
          }
          fill={mood === "dizzy" ? "none" : "#1e293b"}
          stroke="#1e293b"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
