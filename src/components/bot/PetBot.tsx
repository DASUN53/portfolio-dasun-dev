"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { RobotAvatar } from "./RobotAvatar";

const BOT_SIZE = 44;
const EMOTES = ["♥", "beep!", "hi!", "✨", "⚡"];

export interface PetBotProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

function getHeroButtons(container: HTMLDivElement) {
  return Array.from(container.querySelectorAll<HTMLElement>("a, button")).filter(
    (el) => !el.closest("[data-pet-bot]") && el.offsetWidth >= 40
  );
}

function snapToNearestButton(container: HTMLDivElement, rawX: number) {
  const buttons = getHeroButtons(container);
  if (buttons.length === 0) return { x: rawX, y: -BOT_SIZE + 7 };

  let best = buttons[0];
  let bestDist = Infinity;
  for (const btn of buttons) {
    const center = btn.offsetLeft + btn.offsetWidth / 2 - BOT_SIZE / 2;
    const d = Math.abs(rawX - center);
    if (d < bestDist) {
      bestDist = d;
      best = btn;
    }
  }

  const minX = best.offsetLeft + 8;
  const maxX = Math.max(minX, best.offsetLeft + best.offsetWidth - BOT_SIZE - 8);
  return {
    x: Math.min(maxX, Math.max(minX, rawX)),
    y: best.offsetTop - BOT_SIZE + 7,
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
  const maxX = Math.max(minX, btn.offsetLeft + btn.offsetWidth - BOT_SIZE - 10);
  const x = minX + Math.random() * (maxX - minX);
  const y = btn.offsetTop - BOT_SIZE + 7;

  if (Math.hypot(x - currentX, y - currentY) < 18) {
    return { x: maxX, y };
  }
  return { x, y };
}

export function PetBot({ containerRef }: PetBotProps) {
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);
  const [duration, setDuration] = React.useState(0);
  const [walking, setWalking] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [facing, setFacing] = React.useState<"left" | "right">("right");
  const [waving, setWaving] = React.useState(true);
  const [emote, setEmote] = React.useState<string | null>(null);
  const [jumping, setJumping] = React.useState(false);
  const [dying, setDying] = React.useState(false);

  const posRef = React.useRef({ x: 20, y: -BOT_SIZE + 7 });
  const dragOffsetRef = React.useRef({ x: 0, y: 0, startX: 0, startY: 0, moved: false });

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
    const initY = firstBtn ? firstBtn.offsetTop - BOT_SIZE + 7 : -BOT_SIZE + 7;

    posRef.current = { x: initX, y: initY };
    const raf = window.requestAnimationFrame(() => setPos({ x: initX, y: initY }));
    const waveTimer = window.setTimeout(() => setWaving(false), 2200);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(waveTimer);
    };
  }, [containerRef]);

  // Autonomous idle strolling when not dragging or dying
  React.useEffect(() => {
    if (dragging || dying) return;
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
  }, [containerRef, dragging, dying, moveTo]);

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
      }

      if (Math.abs(nextX - posRef.current.x) > 1) {
        setFacing(nextX < posRef.current.x ? "left" : "right");
      }
      posRef.current = { x: nextX, y: nextY };
      setPos({ x: nextX, y: nextY });
    };

    const onPointerUp = () => {
      setDragging(false);
      const container = containerRef.current;
      if (container) {
        const cx = posRef.current.x + BOT_SIZE / 2;
        const cy = posRef.current.y;
        const overButton = getHeroButtons(container).some((btn) => {
          const inX = cx >= btn.offsetLeft - 8 && cx <= btn.offsetLeft + btn.offsetWidth + 8;
          const inY = Math.abs(cy - (btn.offsetTop - BOT_SIZE + 7)) <= 46;
          return inX && inY;
        });

        if (!overButton && dragOffsetRef.current.moved) {
          setDying(true);
          setEmote("x_x");
          moveTo({ x: posRef.current.x, y: posRef.current.y + 85 }, 420);
          window.setTimeout(() => setWalking(false), 420);

          window.setTimeout(() => {
            const firstBtn = getHeroButtons(container)[0];
            const spawn = {
              x: firstBtn ? firstBtn.offsetLeft + 18 : 20,
              y: firstBtn ? firstBtn.offsetTop - BOT_SIZE + 7 : -BOT_SIZE + 7,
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
          }, 1050);
          return;
        }

        const snapped = snapToNearestButton(container, posRef.current.x);
        moveTo(snapped, 260);
        window.setTimeout(() => setWalking(false), 260);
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
    if (!container) return;
    e.preventDefault();
    const rect = container.getBoundingClientRect();
    dragOffsetRef.current = {
      x: e.clientX - rect.left - posRef.current.x,
      y: e.clientY - rect.top - posRef.current.y,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
    setDuration(0);
    setWalking(false);
    setDragging(true);
  };

  if (!pos) return null;

  return (
    <div
      data-pet-bot
      style={{
        left: 0,
        top: 0,
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        transitionProperty: "transform",
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: "cubic-bezier(0.25, 0.8, 0.25, 1)",
      }}
      className="pointer-events-none absolute z-20"
    >
      <div className="relative flex flex-col items-center">
        {emote && (
          <span className="absolute -top-6 whitespace-nowrap rounded-full border border-sky-400/40 bg-surface/90 px-2 py-0.5 text-[10px] font-medium text-sky-300 shadow-sm backdrop-blur-sm">
            {emote}
          </span>
        )}
        <button
          type="button"
          onPointerDown={handlePointerDown}
          aria-label="Drag or pet the little portfolio robot"
          className={cn(
            "pointer-events-auto touch-none rounded-full p-0.5 transition-all duration-300 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
            dragging ? "cursor-grabbing scale-110" : "cursor-grab",
            jumping && "-translate-y-3",
            dying && "rotate-12 scale-75 opacity-0"
          )}
        >
          <RobotAvatar
            size="md"
            mood={dying ? "dizzy" : emote || dragging ? "happy" : "idle"}
            waving={waving}
            walking={walking}
            facing={facing}
            className="h-11 w-11 drop-shadow-[0_4px_10px_rgba(96,165,250,0.35)]"
          />
        </button>
      </div>
    </div>
  );
}
