"use client";

import * as React from "react";
import { Button } from "@/components/ui";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs tracking-[0.14em] text-silver">
        {"<error>"}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md text-sm text-text-2">
        An unexpected error occurred while loading this page.
      </p>
      <div className="mt-7">
        <Button onClick={reset} variant="primary">
          Try again
        </Button>
      </div>
    </div>
  );
}
