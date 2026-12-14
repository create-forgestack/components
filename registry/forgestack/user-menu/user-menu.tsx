"use client";

import * as React from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { handleLogout } from "@/hooks/useAuth";
import { useUser } from "@/context/usercontext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  /** Defaults to the signed-in user from the ForgeStack `useUser()` context. */
  user?: UserMenuUser | null;
  items?: UserMenuItem[];
  /** Defaults to the template's `handleLogout`. */
  onSignOut?: () => Promise<unknown> | void;
  /** Runs after signing out, for example to redirect home. */
  onSignedOut?: () => void;
  /** Show the name next to the avatar on wider screens. */
  showName?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

function initials(user: UserMenuUser) {
  const src = user.displayName || user.email || "?";
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

/** The template's Avatar with the ForgeStack fire fallback. */
export function UserAvatar({ user, className }: { user: UserMenuUser; className?: string }) {
  return (
    <Avatar className={cn("size-8", className)}>
      {user.photoURL && <AvatarImage src={user.photoURL} alt="" referrerPolicy="no-referrer" />}
      <AvatarFallback className="bg-linear-135 from-flame via-ember to-gold text-xs font-semibold text-white">
        {initials(user)}
      </AvatarFallback>
    </Avatar>
  );
}

export function UserMenu({
  user: userProp,
  items = [],
  onSignOut = handleLogout,
  onSignedOut,
  showName = true,
  open,
  onOpenChange,
  className,
}: UserMenuProps) {
  const ctx = useUser();
  const user = userProp === undefined ? ctx.user : userProp;
  const [busy, setBusy] = React.useState(false);
  if (!user) return null;

  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger
        data-slot="user-menu"
        className={cn(
          "group flex items-center gap-2 rounded-full border border-border bg-background p-1 pr-2 text-sm outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ember/40",
          className,
        )}
      >
        <UserAvatar user={user} className="size-7" />
        {showName && <span className="hidden max-w-32 truncate font-medium sm:block">{user.displayName || user.email}</span>}
        <ChevronDown className="size-3.5 text-muted-foreground transition group-data-[state=open]:rotate-180" />
        <span className="sr-only">Account menu</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64 rounded-2xl p-1.5 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.35)]">
        <DropdownMenuLabel className="flex items-center gap-3 px-2.5 pb-3 pt-2 font-normal">
          <UserAvatar user={user} className="size-9" />
          <span className="min-w-0">
            {user.displayName && <span className="block truncate text-sm font-semibold">{user.displayName}</span>}
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
          </span>
        </DropdownMenuLabel>
        {items.length > 0 && <DropdownMenuSeparator />}
        {items.map((it) => (
          <DropdownMenuItem key={it.label} asChild={!!it.href} onSelect={it.onSelect} className="gap-2.5 rounded-lg px-2.5 py-2">
            {it.href ? (
              <a href={it.href}>
                {it.icon}
                {it.label}
              </a>
            ) : (
              <>
                {it.icon}
                {it.label}
              </>
            )}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={busy}
          onSelect={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await onSignOut();
              onOpenChange?.(false);
              onSignedOut?.();
            } finally {
              setBusy(false);
            }
          }}
          className="gap-2.5 rounded-lg px-2.5 py-2 text-flame focus:text-flame [&_svg]:text-flame"
        >
          <LogOut />
          {busy ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
