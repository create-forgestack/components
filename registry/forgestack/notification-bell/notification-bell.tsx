"use client";

import * as React from "react";
import { Bell, CheckCheck, Info, Flame, AlertTriangle, CircleCheck } from "lucide-react";
import { Timestamp, collection, doc, onSnapshot, orderBy as sortBy, limit as take, query, updateDoc } from "firebase/firestore";
import { db } from "@/hooks/useDB";
import { useUser } from "@/context/usercontext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type Notice = {
  id: string;
  title: string;
  body?: string;
  read?: boolean;
  kind?: "info" | "success" | "warning" | "fire";
  createdAt: Date;
};

export type SubscribeFn<T> = (onData: (items: T[]) => void, onError: (error: Error) => void) => () => void;
export type PartUser = { uid: string; displayName?: string | null; email?: string | null; photoURL?: string | null };

function toDate(value: unknown): Date {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === "number" || typeof value === "string") return new Date(value);
  return new Date();
}

/** Live notifications from a collection, newest first. */
export function firestoreNotifications(collectionPath: string, max = 20): SubscribeFn<Notice> {
  return (onData, onError) =>
    onSnapshot(
      query(collection(db, collectionPath), sortBy("createdAt", "desc"), take(max)),
      (snap) =>
        onData(
          snap.docs.map((d) => {
            const data = d.data();
            return { ...data, id: d.id, createdAt: toDate(data.createdAt) } as Notice;
          }),
        ),
      onError,
    );
}

const ICONS = {
  info: Info,
  success: CircleCheck,
  warning: AlertTriangle,
  fire: Flame,
} as const;

const TONES = {
  info: "bg-muted text-muted-foreground",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  fire: "bg-linear-135 from-flame via-ember to-gold text-white",
} as const;

export interface NotificationBellProps {
  user?: PartUser | null;
  /** Collection under the user. Defaults to `users/<uid>/notifications`. */
  path?: (uid: string) => string;
  /** Any live source, for mocks or another database. Wins over `path`. */
  subscribe?: SubscribeFn<Notice>;
  /** Mark one read. Defaults to updateDoc on the notice doc. */
  onRead?: (id: string) => Promise<void> | void;
  /** Mark everything read. Defaults to updateDoc on each unread notice. */
  onReadAll?: (ids: string[]) => Promise<void> | void;
  label?: string;
  className?: string;
}

/** Bell with an unread count and a dropdown of what happened. */
export function NotificationBell({
  user,
  path = (uid) => `users/${uid}/notifications`,
  subscribe,
  onRead,
  onReadAll,
  label = "Notifications",
  className,
}: NotificationBellProps) {
  const context = useUser();
  const current = user !== undefined ? user : context.user;
  const [items, setItems] = React.useState<Notice[] | null>(null);
  const [error, setError] = React.useState<Error | null>(null);
  const [busy, setBusy] = React.useState(false);

  const collectionPath = current ? path(current.uid) : null;
  const source = React.useMemo(
    () => subscribe ?? (collectionPath ? firestoreNotifications(collectionPath) : null),
    [subscribe, collectionPath],
  );

  React.useEffect(() => {
    if (!source) return;
    return source(
      (next) => {
        setItems(next);
        setError(null);
      },
      (e) => setError(e),
    );
  }, [source]);

  const unread = (items ?? []).filter((n) => !n.read);
  const count = unread.length;

  const mark = async (id: string) => {
    if (busy || !collectionPath) return;
    setBusy(true);
    try {
      if (onRead) await onRead(id);
      else await updateDoc(doc(db, collectionPath, id), { read: true });
      setItems((prev) => prev?.map((n) => (n.id === id ? { ...n, read: true } : n)) ?? null);
    } catch {
      // Keep the item unread; the next snapshot will settle it.
    } finally {
      setBusy(false);
    }
  };

  const markAll = async () => {
    if (busy || !collectionPath || !count) return;
    setBusy(true);
    const ids = unread.map((n) => n.id);
    try {
      if (onReadAll) await onReadAll(ids);
      else await Promise.all(ids.map((id) => updateDoc(doc(db, collectionPath, id), { read: true })));
      setItems((prev) => prev?.map((n) => ({ ...n, read: true })) ?? null);
    } catch {
      // Leave them unread and let the live listener win.
    } finally {
      setBusy(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={label} className={cn("relative rounded-lg", className)}>
          <Bell className="size-4" />
          {count > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-flame px-1 text-[10px] font-bold leading-4 text-white">
              {count > 9 ? "9+" : count}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          {label}
          {count > 0 && (
            <button
              type="button"
              onClick={markAll}
              disabled={busy}
              className="flex items-center gap-1 text-[11px] font-normal text-ember hover:underline"
            >
              <CheckCheck className="size-3" /> Mark all read
            </button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {error ? (
          <p className="px-3 py-5 text-center text-xs text-flame">Couldn&apos;t load notifications.</p>
        ) : !items ? (
          <div className="space-y-2 p-3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">You&apos;re all caught up.</p>
        ) : (
          <div className="max-h-80 overflow-y-auto">
            {items.map((n) => {
              const Icon = ICONS[n.kind ?? "info"];
              return (
                <DropdownMenuItem key={n.id} onSelect={(e) => { e.preventDefault(); void mark(n.id); }} className="gap-3 py-2.5">
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", TONES[n.kind ?? "info"])}>
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={cn("truncate text-sm", n.read ? "font-normal text-muted-foreground" : "font-medium text-foreground")}>
                        {n.title}
                      </span>
                      {!n.read && <span className="size-1.5 shrink-0 rounded-full bg-ember" />}
                    </span>
                    {n.body && <span className="mt-0.5 block truncate text-xs text-muted-foreground">{n.body}</span>}
                    <span className="mt-0.5 block text-[10px] text-muted-foreground">{timeAgo(n.createdAt)}</span>
                  </span>
                </DropdownMenuItem>
              );
            })}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function timeAgo(value: Date): string {
  const seconds = Math.max(0, Math.floor((Date.now() - value.getTime()) / 1000));
  if (seconds < 45) return "just now";
  const units: [number, string][] = [
    [31536000, "y"], [2592000, "mo"], [604800, "w"], [86400, "d"], [3600, "h"], [60, "m"],
  ];
  for (const [size, label] of units) if (seconds >= size) return `${Math.floor(seconds / size)}${label} ago`;
  return "just now";
}
