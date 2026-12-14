"use client";

import * as React from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  /** A count or short tag on the right, like 3 or "New". */
  badge?: React.ReactNode;
}

export interface DashboardShellProps {
  brand: React.ReactNode;
  nav: NavItem[];
  /** The href of the page you're on, to mark it in the sidebar. */
  active?: string;
  /** Page title in the top bar. */
  title?: React.ReactNode;
  /** Right side of the top bar, like a search box or `<UserMenu />`. */
  actions?: React.ReactNode;
  /** Pinned to the bottom of the sidebar, like a plan or usage card. */
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** An app layout: sidebar on desktop, slide-in menu on phones, sticky top bar. */
export function DashboardShell({ brand, nav, active, title, actions, footer, children, className }: DashboardShellProps) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const sidebar = (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="flex h-8 items-center px-2 font-semibold tracking-tight">{brand}</div>
      <nav className="grid gap-0.5 text-sm" aria-label="Main">
        {nav.map((item) => {
          const current = item.href === active;
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                "group relative flex h-9 items-center gap-3 rounded-lg px-2.5 transition [&_svg]:size-4",
                current
                  ? "bg-background font-medium text-foreground shadow-sm ring-1 ring-border"
                  : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
              )}
            >
              {current && (
                <span aria-hidden className="absolute -left-4 top-1.5 bottom-1.5 w-1 rounded-r-full bg-linear-to-b from-flame to-gold" />
              )}
              <span className={cn(current && "[&_svg]:text-ember")}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
              {item.badge !== undefined && (
                <span className="ml-auto rounded-md bg-muted px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                  {item.badge}
                </span>
              )}
            </a>
          );
        })}
      </nav>
      {footer && <div className="mt-auto">{footer}</div>}
    </div>
  );

  return (
    <div data-slot="dashboard-shell" className={cn("flex min-h-full w-full bg-background text-foreground", className)}>
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 border-r border-border bg-muted/40 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-in fade-in" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-border bg-background shadow-2xl animate-in slide-in-from-left">
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="-ml-1 grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
          >
            <Menu className="size-4" />
          </button>
          <div className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</div>
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        </header>
        <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
