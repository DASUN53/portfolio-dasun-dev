import * as React from "react";
import { BinaryField } from "@/components/background/BinaryField";
import { BackToTop } from "./BackToTop";
import { CustomCursor } from "./CustomCursor";
import { Footer } from "./Footer";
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
  return (
    <div className="relative min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-silver-btn focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#090909]"
      >
        Skip to content
      </a>
      <BinaryField reducedEffects={reducedEffects} />
      <CustomCursor disabled={reducedEffects} />
      <ScrollProgress />
      <PillNav />
      <main id="main-content" className="relative z-10 flex-1">
        {children}
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
