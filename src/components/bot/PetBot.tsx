"use client";

import * as React from "react";
import { ArrowDown, Check, Copy, Mail, Phone, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { RobotAvatar } from "./RobotAvatar";

const BOT_WIDTH = 48;
const BOT_HEIGHT = 56;
const EMOTES = ["♥", "beep!", "hi!", "✨", "⚡"];

export interface PetBotProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  email?: string;
  phone?: string;
}

function getHeroButtons(container: HTMLDivElement) {
  return Array.from(container.querySelectorAll<HTMLElement>("a, button")).filter(
    (el) => !el.closest("[data-pet-bot]") && el.offsetWidth >= 40
  );
}

function snapToNearestButton(container: HTMLDivElement, rawX: number) {
  const buttons = getHeroButtons(container);
  if (buttons.length === 0) return { x: rawX, y: -BOT_HEIGHT + 5 };

  let best = buttons[0];
  let bestDist = Infinity;
  for (const btn of buttons) {
    const center = btn.offsetLeft + btn.offsetWidth / 2 - BOT_WIDTH / 2;
    const d = Math.abs(rawX - center);
    if (d < bestDist) {
      bestDist = d;
      best = btn;
    }
  }

  const minX = best.offsetLeft + 8;
  const maxX = Math.max(minX, best.offsetLeft + best.offsetWidth - BOT_WIDTH - 8);
  return {
    x: Math.min(maxX, Math.max(minX, rawX)),
    y: best.offsetTop - BOT_HEIGHT + 5,
  };
}

function pickHeroButtonTarget(
  container: HTMLDivElement,
  currentX: number,
  currentY: number
) {
  const buttons = getHeroButtons(container);
  if (buttons.length === 0) return null;

  const btn = buttons[Math.floor(Math.random() * buttons.length)];
  const minX = btn.offsetLeft + 10;
  const maxX = Math.max(minX, btn.offsetLeft + btn.offsetWidth - BOT_WIDTH - 10);
  const x = minX + Math.random() * (maxX - minX);
  const y = btn.offsetTop - BOT_HEIGHT + 5;

  if (Math.hypot(x - currentX, y - currentY) < 18) {
    return { x: maxX, y };
  }
  return { x, y };
}

export function PetBot({ containerRef, email, phone = "+94 77 000 0000" }: PetBotProps) {
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);
  const [duration, setDuration] = React.useState(0);
  const [walking, setWalking] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [facing, setFacing] = React.useState<"left" | "right">("right");
  const [waving, setWaving] = React.useState(true);
  const [emote, setEmote] = React.useState<string | null>(null);
  const [jumping, setJumping] = React.useState(false);
  const [dying, setDying] = React.useState(false);
  const [contactOpen, setContactOpen] = React.useState(false);
  const [copiedField, setCopiedField] = React.useState<"email" | "phone" | null>(null);

  const posRef = React.useRef({ x: 20, y: -BOT_HEIGHT + 5 });
  const dragOffsetRef = React.useRef({ x: 0, y: 0, startX: 0, startY: 0, moved: false });
  const longPressTimerRef = React.useRef<number | null>(null);
  const longPressTriggeredRef = React.useRef(false);
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  const moveTo = React.useCallback(
    (target: { x: number; y: number }, ms: number) => {
      const current = posRef.current;
      if (Math.abs(target.x - current.x) > 2) {
        setFacing(target.x < current.x ? "left" : "right");
      }
      setDuration(ms);
      setWalking(ms > 0);
      setWaving(false);
      posRef.current = target;
      setPos(target);
    },
    []
  );

  // Place pet on the first hero button once mounted
  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const firstBtn = getHeroButtons(container)[0];
    const initX = firstBtn ? firstBtn.offsetLeft + 18 : 20;
    const initY = firstBtn ? firstBtn.offsetTop - BOT_HEIGHT + 5 : -BOT_HEIGHT + 5;

    posRef.current = { x: initX, y: initY };
    const raf = window.requestAnimationFrame(() => setPos({ x: initX, y: initY }));
    const waveTimer = window.setTimeout(() => setWaving(false), 2200);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(waveTimer);
    };
  }, [containerRef]);

  // Close contact popup on Escape or outside click
  React.useEffect(() => {
    if (!contactOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setContactOpen(false);
    };
    const onDocDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setContactOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onDocDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onDocDown);
    };
  }, [contactOpen]);

  // Autonomous idle strolling when not dragging, dying, or showing contact card
  React.useEffect(() => {
    if (dragging || dying || contactOpen) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let moveTimer: number | undefined;
    let arriveTimer: number | undefined;

    const scheduleNext = () => {
      const wait = 2600 + Math.random() * 2400;
      moveTimer = window.setTimeout(() => {
        const container = containerRef.current;
        if (!container) return;

        const current = posRef.current;
        const target = pickHeroButtonTarget(container, current.x, current.y);
        if (!target) {
          scheduleNext();
          return;
        }

        const dist = Math.hypot(target.x - current.x, target.y - current.y);
        const ms = Math.round(Math.min(1800, Math.max(750, dist * 5.5)));
        moveTo(target, ms);

        arriveTimer = window.setTimeout(() => {
          setWalking(false);
          if (Math.random() > 0.4) {
            setWaving(true);
            window.setTimeout(() => setWaving(false), 1200);
          }
          scheduleNext();
        }, ms);
      }, wait);
    };

    scheduleNext();
    return () => {
      if (moveTimer) window.clearTimeout(moveTimer);
      if (arriveTimer) window.clearTimeout(arriveTimer);
    };
  }, [containerRef, dragging, dying, contactOpen, moveTo]);

  // Drag with cursor
  React.useEffect(() => {
    if (!dragging) return;

    const onPointerMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const nextX = e.clientX - rect.left - dragOffsetRef.current.x;
      const nextY = e.clientY - rect.top - dragOffsetRef.current.y;

      if (
        Math.hypot(
          e.clientX - dragOffsetRef.current.startX,
          e.clientY - dragOffsetRef.current.startY
        ) > 4
      ) {
        dragOffsetRef.current.moved = true;
        if (longPressTimerRef.current) {
          window.clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = null;
        }
      }

      if (Math.abs(nextX - posRef.current.x) > 1) {
        setFacing(nextX < posRef.current.x ? "left" : "right");
      }
      posRef.current = { x: nextX, y: nextY };
      setPos({ x: nextX, y: nextY });
    };

    const onPointerUp = () => {
      if (longPressTimerRef.current) {
        window.clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
      setDragging(false);
      if (longPressTriggeredRef.current) return;

      const container = containerRef.current;
      if (container) {
        const cx = posRef.current.x + BOT_WIDTH / 2;
        const cy = posRef.current.y;
        const overOrAboveButton = getHeroButtons(container).some((btn) => {
          const inX = cx >= btn.offsetLeft - 8 && cx <= btn.offsetLeft + btn.offsetWidth + 8;
          const inOrAboveY = cy <= btn.offsetTop - BOT_HEIGHT + 45;
          return inX && inOrAboveY;
        });

        if (!overOrAboveButton && dragOffsetRef.current.moved) {
          setDying(true);
          setEmote("x_x");
          moveTo({ x: posRef.current.x, y: posRef.current.y + 85 }, 750);
          setWalking(false);

          window.setTimeout(() => {
            const firstBtn = getHeroButtons(container)[0];
            const spawn = {
              x: firstBtn ? firstBtn.offsetLeft + 18 : 20,
              y: firstBtn ? firstBtn.offsetTop - BOT_HEIGHT + 5 : -BOT_HEIGHT + 5,
            };
            setDying(false);
            setDuration(0);
            posRef.current = spawn;
            setPos(spawn);
            setWaving(true);
            setEmote("hi!");
            window.setTimeout(() => {
              setWaving(false);
              setEmote(null);
            }, 1400);
          }, 1350);
          return;
        }

        const snapped = snapToNearestButton(container, posRef.current.x);
        const dropDist = Math.abs(snapped.y - posRef.current.y);
        const dropMs = Math.round(Math.min(1100, Math.max(520, dropDist * 3.5)));
        moveTo(snapped, dropMs);
        setWalking(false);
      }
      if (!dragOffsetRef.current.moved) {
        setJumping(true);
        setWaving(true);
        setEmote(EMOTES[Math.floor(Math.random() * EMOTES.length)]);
        window.setTimeout(() => setJumping(false), 320);
        window.setTimeout(() => {
          setWaving(false);
          setEmote(null);
        }, 1400);
      }
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [containerRef, dragging, moveTo]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const container = containerRef.current;
    if (!container || dying) return;
    e.preventDefault();
    const rect = container.getBoundingClientRect();
    dragOffsetRef.current = {
      x: e.clientX - rect.left - posRef.current.x,
      y: e.clientY - rect.top - posRef.current.y,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
    longPressTriggeredRef.current = false;
    if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      if (!dragOffsetRef.current.moved) {
        longPressTriggeredRef.current = true;
        setDragging(false);
        setWalking(false);
        setWaving(true);
        setEmote(null);
        setContactOpen(true);
      }
    }, 480);

    setDuration(0);
    setWalking(false);
    setDragging(true);
  };

  const handleCopy = (field: "email" | "phone", value?: string) => {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1600);
  };

  const handleJumpToContact = () => {
    setContactOpen(false);
    setWaving(false);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!pos) return null;

  return (
    <div
      ref={rootRef}
      data-pet-bot
      style={{
        left: 0,
        top: 0,
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        transitionProperty: "transform",
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: "cubic-bezier(0.25, 0.8, 0.25, 1)",
      }}
      className="pointer-events-none absolute z-30"
    >
      <div className="relative flex flex-col items-center">
        {contactOpen && (
          <div
            role="dialog"
            aria-label="Quick contact"
            className="pointer-events-auto absolute bottom-full mb-2 w-56 rounded-2xl border border-border-strong bg-surface/95 p-3 shadow-[var(--shadow-silver-pill)] backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text">Get in touch</span>
              <button
                type="button"
                onClick={() => {
                  setContactOpen(false);
                  setWaving(false);
                }}
                aria-label="Close contact card"
                className="cursor-pointer rounded-full p-1 text-text-2 hover:bg-elevated hover:text-text"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {email && (
              <div className="mt-2 flex items-center justify-between gap-1.5 rounded-xl border border-border bg-surface-2 px-2.5 py-1.5">
                <a
                  href={`mailto:${email}`}
                  className="inline-flex min-w-0 items-center gap-1.5 truncate text-[11px] text-silver hover:text-text"
                >
                  <Mail className="h-3 w-3 shrink-0 text-sky-400" />
                  <span className="truncate">{email}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("email", email)}
                  aria-label="Copy email"
                  className="cursor-pointer rounded p-1 text-text-2 hover:bg-elevated hover:text-text"
                >
                  {copiedField === "email" ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </div>
            )}

            {phone && (
              <div className="mt-1.5 flex items-center justify-between gap-1.5 rounded-xl border border-border bg-surface-2 px-2.5 py-1.5">
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="inline-flex min-w-0 items-center gap-1.5 truncate text-[11px] text-silver hover:text-text"
                >
                  <Phone className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span className="truncate">{phone}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("phone", phone)}
                  aria-label="Copy phone number"
                  className="cursor-pointer rounded p-1 text-text-2 hover:bg-elevated hover:text-text"
                >
                  {copiedField === "phone" ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleJumpToContact}
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-silver-btn px-3 py-1.5 text-[11px] font-medium text-[#090909] transition-opacity hover:opacity-90"
            >
              <span>Open Contact Form</span>
              <ArrowDown className="h-3 w-3" />
            </button>
          </div>
        )}

        {emote && !contactOpen && (
          <span className="absolute -top-6 whitespace-nowrap rounded-full border border-sky-400/40 bg-surface/90 px-2 py-0.5 text-[10px] font-medium text-sky-300 shadow-sm backdrop-blur-sm">
            {emote}
          </span>
        )}

        <button
          type="button"
          onPointerDown={handlePointerDown}
          title="Click to pet · Drag to move · Long press to contact"
          aria-label="Portfolio pet robot: click to pet, drag to move, or long press for quick contact"
          className={cn(
            "pointer-events-auto touch-none rounded-full p-0.5 transition-all duration-300 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
            dragging ? "cursor-grabbing scale-110" : "cursor-grab",
            jumping && "-translate-y-3",
            dying && "rotate-12 scale-75 opacity-0"
          )}
        >
          <RobotAvatar
            size="md"
            mood={dying ? "dizzy" : emote || dragging || contactOpen ? "happy" : "idle"}
            waving={waving}
            walking={walking}
            facing={facing}
            className="h-14 w-12 drop-shadow-[0_4px_12px_rgba(56,189,248,0.38)]"
          />
        </button>
      </div>
    </div>
  );
}
