"use client";

import * as React from "react";

export interface CustomCursorProps {
  disabled?: boolean;
}

export function CustomCursor({ disabled = false }: CustomCursorProps) {
  const dotRef = React.useRef<HTMLDivElement | null>(null);
  const ringRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (disabled) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineQuery = window.matchMedia("(pointer: fine)");

    if (motionQuery.matches || !fineQuery.matches) return;

    const root = document.documentElement;
    root.classList.add("custom-cursor-enabled");

    const pointer = { x: -100, y: -100, visible: false, interactive: false, pressed: false };
    const ringPos = { x: -100, y: -100 };
    let rafId = 0;

    const isInteractiveTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'a, button, [role="button"], input, textarea, select, label[for], summary'
        )
      );
    };

    const render = () => {
      rafId = 0;

      // Dot follows exact pointer with zero lag so clicks are pixel-accurate
      if (dotRef.current) {
        dotRef.current.style.opacity = pointer.visible ? "1" : "0";
        const dotScale = pointer.pressed ? 0.75 : pointer.interactive ? 1.25 : 1;
        dotRef.current.style.transform = `translate3d(${pointer.x - 3}px, ${pointer.y - 3}px, 0) scale(${dotScale})`;
      }

      // Outer ring smoothly trails slightly
      ringPos.x += (pointer.x - ringPos.x) * 0.22;
      ringPos.y += (pointer.y - ringPos.y) * 0.22;

      if (ringRef.current) {
        ringRef.current.style.opacity = pointer.visible ? "1" : "0";
        const ringScale = pointer.pressed ? 0.85 : pointer.interactive ? 1.3 : 1;
        ringRef.current.style.transform = `translate3d(${ringPos.x - 16}px, ${ringPos.y - 16}px, 0) scale(${ringScale})`;
        ringRef.current.style.borderColor = pointer.interactive
          ? "rgba(76, 195, 138, 0.75)"
          : "rgba(191, 196, 206, 0.55)";
      }

      const settled =
        Math.abs(pointer.x - ringPos.x) < 0.2 &&
        Math.abs(pointer.y - ringPos.y) < 0.2;

      if (!settled && pointer.visible) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(render);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!pointer.visible) {
        ringPos.x = e.clientX;
        ringPos.y = e.clientY;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.visible = true;
      pointer.interactive = isInteractiveTarget(e.target);
      schedule();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.pressed = true;
      schedule();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.pressed = false;
      schedule();
    };

    const onMouseLeave = () => {
      pointer.visible = false;
      schedule();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      root.classList.remove("custom-cursor-enabled");
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] hidden md:block"
    >
      <div
        ref={ringRef}
        className="absolute left-0 top-0 h-8 w-8 rounded-full border border-silver/55 opacity-0 transition-[opacity,border-color] duration-150 will-change-transform"
      />
      <div
        ref={dotRef}
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-green-dot opacity-0 shadow-[0_0_10px_#4CC38A] transition-opacity duration-150 will-change-transform"
      />
    </div>
  );
}
