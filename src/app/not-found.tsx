import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs tracking-[0.14em] text-silver">
        {"<404>"}
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-text-2">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex h-11 items-center rounded-full bg-silver-btn px-6 text-sm font-medium text-[#090909] shadow-[var(--shadow-silver-btn)] hover:bg-white"
      >
        Back to home →
      </Link>
    </div>
  );
}
