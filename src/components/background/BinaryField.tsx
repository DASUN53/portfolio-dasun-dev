"use client";

import * as React from "react";

export interface BinaryFieldProps {
  radius?: number;
  cellWidth?: number;
  cellHeight?: number;
  intensity?: number;
  reducedEffects?: boolean;
}

const DIM_COLOR = "#1a1a1a";
const GREEN_DIGIT = [79, 143, 108] as const; // #4F8F6C
const GREEN_BRIGHT = [127, 214, 164] as const; // #7FD6A4
const DIM_RGB = [26, 26, 26] as const; // #1a1a1a

function mixRgb(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number
): string {
  const clamped = Math.max(0, Math.min(1, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * clamped);
  const g = Math.round(a[1] + (b[1] - a[1]) * clamped);
  const bl = Math.round(a[2] + (b[2] - a[2]) * clamped);
  return `rgb(${r}, ${g}, ${bl})`;
}

/**
 * Deterministic PRNG (Mulberry32) so the initial grid looks consistent.
 */
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function BinaryField({
  radius = 300,
  cellWidth = 19.4,
  cellHeight = 26,
  intensity = 1,
  reducedEffects = false,
}: BinaryFieldProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const glowRef = React.useRef<HTMLDivElement | null>(null);
  const markerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarseQuery = window.matchMedia("(pointer: coarse)");

    let prefersReduced = reducedEffects || motionQuery.matches;
    let isCoarse = coarseQuery.matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let cols = 0;
    let rows = 0;

    let digits = new Uint8Array(0);
    let brightFlags = new Uint8Array(0); // 1 = highlighted bright digit
    let nextFlipAt = new Float64Array(0);

    const offscreen = document.createElement("canvas");
    const offCtx = offscreen.getContext("2d");

    const target = { x: width * 0.68, y: height * 0.45, active: !isCoarse };
    const pos = { x: target.x, y: target.y };

    let rafId = 0;
    let isHidden = document.hidden;
    let resizeTimer: number | null = null;
    let scrollY = window.scrollY;
    let lastDrawnScroll = scrollY;

    const buildGrid = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      offscreen.width = canvas.width;
      offscreen.height = canvas.height;

      cols = Math.ceil(width / cellWidth) + 2;
      rows = Math.ceil(height / cellHeight) + 2;
      const total = cols * rows;

      digits = new Uint8Array(total);
      brightFlags = new Uint8Array(total);
      nextFlipAt = new Float64Array(total);

      const rand = mulberry32(20261204);
      const now = performance.now();

      for (let i = 0; i < total; i++) {
        digits[i] = rand() > 0.5 ? 1 : 0;
        if (rand() < 0.032) {
          brightFlags[i] = 1;
          nextFlipAt[i] = now + 150 + rand() * 250;
        }
      }

      if (offCtx) {
        offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        offCtx.clearRect(0, 0, width, height);
        offCtx.font = '400 14px "JetBrains Mono", ui-monospace, monospace';
        offCtx.textAlign = "center";
        offCtx.textBaseline = "middle";
        offCtx.fillStyle = DIM_COLOR;

        for (let r = 0; r < rows; r++) {
          const y = r * cellHeight + cellHeight * 0.5;
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const x = c * cellWidth + cellWidth * 0.5;
            offCtx.fillText(digits[idx] === 1 ? "1" : "0", x, y);
          }
        }
      }
    };

    const drawStaticFrame = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(offscreen, 0, 0);
    };

    const updateOverlays = (x: number, y: number, visible: boolean) => {
      const effectiveRadius = isCoarse ? radius * 0.72 : radius;
      if (glowRef.current) {
        glowRef.current.style.opacity = visible ? String(0.22 * intensity) : "0";
        glowRef.current.style.transform = `translate3d(${x - effectiveRadius}px, ${y - effectiveRadius}px, 0)`;
        glowRef.current.style.width = `${effectiveRadius * 2}px`;
        glowRef.current.style.height = `${effectiveRadius * 2}px`;
      }
      if (markerRef.current) {
        const showMarker = !prefersReduced && !isCoarse && visible;
        markerRef.current.style.opacity = showMarker ? "1" : "0";
        markerRef.current.style.transform = `translate3d(${x - 16}px, ${y - 16}px, 0)`;
      }
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      if (isHidden) return;

      if (prefersReduced) {
        drawStaticFrame();
        updateOverlays(0, 0, false);
        return;
      }

      if (isCoarse) {
        // Gentle autonomous Lissajous drift on touch devices
        const t = now * 0.00035;
        pos.x = width * (0.5 + 0.28 * Math.sin(t * 1.1));
        pos.y = height * (0.45 + 0.22 * Math.cos(t * 0.85));
      } else {
        pos.x += (target.x - pos.x) * 0.08;
        pos.y += (target.y - pos.y) * 0.08;
      }

      const effectiveRadius = isCoarse ? radius * 0.72 : radius;
      const radiusSq = effectiveRadius * effectiveRadius;
      const parallaxOffset = ((scrollY * 0.15) % cellHeight + cellHeight) % cellHeight;

      // Draw base static grid with subtle scroll parallax
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(offscreen, 0, -parallaxOffset * dpr);

      // Redraw only cells inside the spotlight bounding box
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = '400 14px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const minCol = Math.max(0, Math.floor((pos.x - effectiveRadius) / cellWidth));
      const maxCol = Math.min(cols - 1, Math.ceil((pos.x + effectiveRadius) / cellWidth));
      const minRow = Math.max(0, Math.floor((pos.y - effectiveRadius + parallaxOffset) / cellHeight));
      const maxRow = Math.min(rows - 1, Math.ceil((pos.y + effectiveRadius + parallaxOffset) / cellHeight));

      let anyFlipped = false;

      for (let r = minRow; r <= maxRow; r++) {
        const y = r * cellHeight + cellHeight * 0.5 - parallaxOffset;
        for (let c = minCol; c <= maxCol; c++) {
          const idx = r * cols + c;
          const x = c * cellWidth + cellWidth * 0.5;
          const dx = x - pos.x;
          const dy = y - pos.y;
          const distSq = dx * dx + dy * dy;

          if (distSq > radiusSq) continue;

          const falloff = Math.pow(1 - Math.sqrt(distSq) / effectiveRadius, 2) * intensity;

          if (brightFlags[idx] === 1) {
            if (now >= nextFlipAt[idx]) {
              digits[idx] = digits[idx] === 1 ? 0 : 1;
              nextFlipAt[idx] = now + 150 + Math.random() * 250;
              anyFlipped = true;
            }
            ctx.fillStyle = mixRgb(DIM_RGB, GREEN_BRIGHT, Math.min(1, falloff * 1.15));
          } else {
            ctx.fillStyle = mixRgb(DIM_RGB, GREEN_DIGIT, falloff);
          }

          // Clear dim cell before drawing brightened digit so alpha/anti-aliasing stays crisp
          ctx.clearRect(
            c * cellWidth,
            r * cellHeight - parallaxOffset,
            cellWidth,
            cellHeight
          );
          ctx.fillText(digits[idx] === 1 ? "1" : "0", x, y);
        }
      }

      updateOverlays(pos.x, pos.y, isCoarse || target.active);

      const settled =
        !isCoarse &&
        Math.abs(target.x - pos.x) < 0.25 &&
        Math.abs(target.y - pos.y) < 0.25 &&
        Math.abs(scrollY - lastDrawnScroll) < 0.1;

      lastDrawnScroll = scrollY;

      // Keep running if pointer is moving, touch Lissajous is active, or bright digits are inside radius
      if (!settled || isCoarse || target.active || anyFlipped) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const scheduleFrame = () => {
      if (!rafId && !isHidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isCoarse || prefersReduced) return;
      target.x = e.clientX;
      target.y = e.clientY;
      target.active = true;
      scheduleFrame();
    };

    const onScroll = () => {
      scrollY = window.scrollY;
      scheduleFrame();
    };

    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        buildGrid();
        scheduleFrame();
      }, 150);
    };

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      if (isHidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!isHidden) {
        scheduleFrame();
      }
    };

    const onMotionChange = () => {
      prefersReduced = reducedEffects || motionQuery.matches;
      scheduleFrame();
    };

    const onPointerTypeChange = () => {
      isCoarse = coarseQuery.matches;
      scheduleFrame();
    };

    buildGrid();
    scheduleFrame();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);
    coarseQuery.addEventListener("change", onPointerTypeChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
      coarseQuery.removeEventListener("change", onPointerTypeChange);
    };
  }, [radius, cellWidth, cellHeight, intensity, reducedEffects]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        ref={glowRef}
        className="absolute left-0 top-0 rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(47, 143, 91, 1) 0%, rgba(47, 143, 91, 0) 70%)",
        }}
      />
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div
        ref={markerRef}
        className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full border border-silver/50 opacity-0 transition-opacity duration-200 will-change-transform"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-green-dot shadow-[0_0_8px_#4CC38A]" />
      </div>
    </div>
  );
}
