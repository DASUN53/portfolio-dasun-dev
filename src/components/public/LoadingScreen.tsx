"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface LoadingScreenProps {
  onFinish?: () => void;
}

export function LoadingScreen({ onFinish }: LoadingScreenProps) {
  const prefersReduced = useReducedMotion();
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    if (prefersReduced) {
      onFinish?.();
      return;
    }

    const hideTimer = window.setTimeout(() => {
      setDone(true);
      onFinish?.();
    }, 2000);

    return () => {
      window.clearTimeout(hideTimer);
    };
  }, [prefersReduced, onFinish]);

  const show = !prefersReduced && !done;

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#040404] px-6"
        >
          {/* Very subtle dark-green radial ambiance */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[380px] w-[380px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(47, 143, 91, 0.08) 0%, rgba(47, 143, 91, 0) 65%)",
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center gap-6"
          >
            <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border border-silver/45 bg-[#0b0b0b] p-3.5 shadow-[0_0_36px_rgba(191,196,206,0.16)]">
              <Image
                src="/images/logo.svg"
                alt="Dasun.dev logo"
                width={64}
                height={64}
                priority
              />
            </div>

            <div className="flex flex-col items-center gap-2 text-center">
              <div className="font-mono text-sm font-medium tracking-[0.22em] text-text">
                dasun<span className="text-silver">.dev</span>
              </div>
              <span className="font-mono text-[11px] tracking-[0.14em] text-text-2">
                software · devops · cloud
              </span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="h-[2px] w-44 overflow-hidden rounded-full bg-[#1a1a1a]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full origin-left bg-gradient-to-r from-silver/60 via-white to-silver"
                />
              </div>
              <span className="font-mono text-[10px] tracking-[0.18em] text-text-muted">
                {"<loading />"}
              </span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
