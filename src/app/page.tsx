import Link from "next/link";

export default function HomePage() {
  return (
    <main className="bg-[var(--background)]">
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-sm text-[var(--muted)]">Outbound Automation for Founders</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-semibold tracking-tight">
          Turn LinkedIn engagement into pipeline on autopilot.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-[var(--muted)]">
          Scrape post engagers, score leads, craft personalized DMs, and handle replies from one control center.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/dashboard" className="rounded-lg bg-[var(--brand)] px-5 py-3 text-sm font-medium text-[var(--brand-contrast)]">
            Open Dashboard
          </Link>
          <Link href="/login" className="rounded-lg border px-5 py-3 text-sm font-medium">
            Sign In
          </Link>
        </div>
      </section>
    </main>
  );
}
