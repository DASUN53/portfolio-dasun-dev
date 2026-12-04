"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="bg-[#090909] text-white antialiased">
      <body className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-semibold">Application Error</h1>
        <p className="mt-2 text-sm text-[#a3a3a3]">
          A critical error occurred. Please reload or try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-full bg-[#d9dce2] px-6 py-2.5 text-sm font-medium text-[#090909] cursor-pointer"
        >
          Reload
        </button>
      </body>
    </html>
  );
}
