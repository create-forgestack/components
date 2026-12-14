"use client";

import * as React from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

export interface UserMenuUser {
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}

export interface UserMenuItem {
  label: string;
  href?: string;
  onSelect?: () => void;
  icon?: React.ReactNode;
}

export interface UserMenuProps {
  user: UserMenuUser;
  items?: UserMenuItem[];
  /** Defaults to Firebase signOut from `@/lib/firebase`. */
  onSignOut?: () => Promise<unknown> | void;
  /** Show the name next to the avatar on wider screens. */
  showName?: boolean;
  /** Control the menu yourself. Leave out to let the button open and close it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

function initials(user: UserMenuUser) {
  const src = user.displayName || user.email || "?";
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

export function Avatar({ user, className }: { user: UserMenuUser; className?: string }) {
  const [broken, setBroken] = React.useState(false);
  return (
    <span className={cn("relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full text-xs font-semibold", className)}>
      {user.photoURL && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element -- avatars come from any host (Google, Storage)
        <img src={user.photoURL} alt="" className="size-full object-cover" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
      ) : (
        <span className="grid size-full place-items-center bg-linear-135 from-flame via-ember to-gold text-white">{initials(user)}</span>
      )}
    </span>
  );
}

async function firebaseSignOut() {
  const [{ signOut }, { auth }] = await Promise.all([import("firebase/auth"), import("@/lib/firebase")]);
  await signOut(auth);
}

export function UserMenu({
  user,
  items = [],
  onSignOut = firebaseSignOut,
  showName = true,
  open: openProp,
  onOpenChange,
  className,
}: UserMenuProps) {
  const [inner, setInner] = React.useState(false);
  const open = openProp ?? inner;
  const setOpen = React.useCallback(
    (next: boolean) => {
      onOpenChange?.(next);
      if (openProp === undefined) setInner(next);
    },
    [openProp, onOpenChange],
  );
  const [busy, setBusy] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const menuId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    root.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  function onMenuKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const list = Array.from(root.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
    const i = list.indexOf(document.activeElement as HTMLElement);
    list[(i + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length]?.focus();
  }

  const row =
    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-foreground outline-none transition hover:bg-muted focus-visible:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground";

  return (
    <div ref={root} data-slot="user-menu" className={cn("relative inline-block", className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full border border-border bg-background p-1 pr-2 text-sm transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
      >
        <Avatar user={user} className="size-7" />
        {showName && <span className="hidden max-w-32 truncate font-medium sm:block">{user.displayName || user.email}</span>}
        <ChevronDown className={cn("size-3.5 text-muted-foreground transition", open && "rotate-180")} />
        <span className="sr-only">Account menu</span>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          onKeyDown={onMenuKey}
          className="absolute right-0 z-50 mt-2 w-64 origin-top-right animate-in fade-in zoom-in-95 rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-[0_20px_50px_-20px_rgb(0_0_0/0.35)]"
        >
          <div className="flex items-center gap-3 px-2.5 pb-3 pt-2">
            <Avatar user={user} className="size-9" />
            <div className="min-w-0">
              {user.displayName && <p className="truncate text-sm font-semibold">{user.displayName}</p>}
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          {items.length > 0 && <div className="my-1 h-px bg-border" />}
          {items.map((it) =>
            it.href ? (
              <a key={it.label} role="menuitem" href={it.href} className={row} onClick={() => setOpen(false)}>
                {it.icon}
                {it.label}
              </a>
            ) : (
              <button
                key={it.label}
                role="menuitem"
                type="button"
                className={row}
                onClick={() => {
                  setOpen(false);
                  it.onSelect?.();
                }}
              >
                {it.icon}
                {it.label}
              </button>
            ),
          )}
          <div className="my-1 h-px bg-border" />
          <button
            role="menuitem"
            type="button"
            disabled={busy}
            className={cn(row, "text-flame [&_svg]:text-flame")}
            onClick={async () => {
              setBusy(true);
              try {
                await onSignOut();
                setOpen(false);
              } finally {
                setBusy(false);
              }
            }}
          >
            <LogOut />
            {busy ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
