import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center px-4 py-20">
      <div className="observatory-panel max-w-lg rounded-3xl p-8 text-center sm:p-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-border-strong bg-accent/10 text-accent">
          <Compass className="h-6 w-6" />
        </div>
        <div className="mt-5 font-mono text-xs tracking-[0.22em] text-accent uppercase">
          Sector Uncharted · 404
        </div>
        <h1 className="mt-2 font-serif text-4xl text-foreground">
          Lost Beyond the Horizon
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The page you&apos;re looking for isn&apos;t in our star atlas. Let&apos;s guide you back to the observatory.
        </p>
        <div className="mt-7">
          <Link
            href="/"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-6 py-3 text-xs font-semibold text-background transition-all hover:brightness-110"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            Return to Stellar Science
          </Link>
        </div>
      </div>
    </section>
  );
}
