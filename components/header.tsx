import Link from "next/link";
import { links } from "@/lib/site";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-[17px] font-bold tracking-tight">
          <Mark />
          ForgeStack
          <span className="rounded-md border border-line bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#6f6a63]">
            parts
          </span>
        </Link>
        <div className="flex min-w-0 items-center gap-0.5 text-sm sm:gap-1">
          <Link href="/installation" className="rounded-lg px-2.5 py-2 text-[#6f6a63] transition hover:text-ink sm:px-3">
            Install
          </Link>
          <a href={links.docs} className="hidden rounded-lg px-3 py-2 text-[#6f6a63] transition hover:text-ink sm:block">
            Docs
          </a>
          <a href={links.home} className="hidden rounded-lg px-3 py-2 text-[#6f6a63] transition hover:text-ink md:block">
            ForgeStack
          </a>
          <a
            href={links.github}
            className="ml-1 inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-2 font-medium text-paper transition hover:bg-black"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="currentColor">
              <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
            </svg>
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-[#6f6a63] sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>Copy them, change them, they&apos;re yours. MIT licensed.</p>
        <p className="flex gap-4">
          <a href={links.home} className="hover:text-ink">ForgeStack</a>
          <a href={links.docs} className="hover:text-ink">Docs</a>
          <a href={links.cli} className="hover:text-ink">CLI</a>
        </p>
      </div>
    </footer>
  );
}

function Mark() {
  return (
    <svg viewBox="0 0 28 28" className="size-7" aria-hidden>
      <defs>
        <linearGradient id="fs-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e5091b" />
          <stop offset="0.5" stopColor="#ff5a00" />
          <stop offset="1" stopColor="#f5b400" />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="7" fill="url(#fs-mark)" />
      <path d="M9 7.5h10.5v3.2h-6.8v2.6h5.9v3.1h-5.9v4.1H9z" fill="#fff" />
    </svg>
  );
}
