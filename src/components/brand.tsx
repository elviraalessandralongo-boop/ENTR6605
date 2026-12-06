import Link from "next/link";

/** A small coffee cup drawn in one stroke. */
export function CupMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 13h16v6a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-6Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M22 15h1.5a3 3 0 0 1 0 6H22"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M11 9c0-1.5 1.5-1.5 1.5-3M15.5 9c0-1.5 1.5-1.5 1.5-3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Wordmark() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 text-espresso">
      <CupMark className="h-7 w-7 text-clay" />
      <span className="font-serif text-xl">Fika Break</span>
    </Link>
  );
}

export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
      <Wordmark />
      <nav className="flex items-center gap-2 text-sm">{children}</nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-5xl px-5 py-10 text-sm text-muted sm:px-8">
      <div className="flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:justify-between">
        <p>Fika Break · a Toronto pilot around King &amp; Bay</p>
        <Link href="/rules" className="hover:text-espresso">
          House rules
        </Link>
      </div>
    </footer>
  );
}
