"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { BinaryField } from "@/components/background/BinaryField";
import { BackToTop } from "./BackToTop";
import { CustomCursor } from "./CustomCursor";
import { Footer } from "./Footer";
import { LoadingScreen } from "./LoadingScreen";
import { PillNav } from "./PillNav";
import { ScrollProgress } from "./ScrollProgress";

export interface PublicShellProps {
  children: React.ReactNode;
  reducedEffects?: boolean;
}

export function PublicShell({
  children,
  reducedEffects = false,
}: PublicShellProps) {
  const prefersReduced = useReducedMotion();
  const [revealed, setRevealed] = React.useState(false);

  const handleFinish = React.useCallback(() => {
    setRevealed(true);
  }, []);

  const isVisible = Boolean(prefersReduced) || revealed;

  return (
    <div className="relative min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-silver-btn focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#090909]"
      >
        Skip to content
      </a>
      <LoadingScreen onFinish={handleFinish} />
      <BinaryField reducedEffects={reducedEffects} />
      <CustomCursor disabled={reducedEffects} />
      <ScrollProgress />
      <PillNav />
      <motion.main
        id="main-content"
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex-1"
      >
        {children}
      </motion.main>
      <Footer />
      <BackToTop />
    </div>
  );
}
