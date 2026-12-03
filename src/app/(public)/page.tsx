export default function HomePage() {
  return (
    <section
      id="home"
      className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 pt-28 pb-16"
    >
      <p className="font-mono text-xs tracking-[0.14em] text-text-2">
        {"<span> software · devops · cloud </span>"}
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-[-0.03em] text-text sm:text-6xl">
        Hey,
        <br />
        I&apos;m <span className="text-silver">D</span>asun,
        <br />
        engineering what&apos;s next.
      </h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-text-2">
        Public shell, Binary Field background, and floating navigation are ready.
        Next up: wiring the full Hero, About, and portfolio sections in Phase 6.
      </p>
    </section>
  );
}
