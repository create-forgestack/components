"use client";

import * as React from "react";
import { Activity as Pulse, Check, MessageSquare, Plus, Trash2, UserPlus, Flame } from "lucide-react";
import { Timestamp, collection, onSnapshot, orderBy as sortBy, limit as take, query } from "firebase/firestore";
import { db } from "@/hooks/useDB";
import { cn } from "@/lib/utils";

export type ActivityKind = "create" | "update" | "delete" | "comment" | "join" | "fire";
export type Activity = {
  id: string;
  actor: string;
  action: string;
  target?: string;
  kind?: ActivityKind;
  createdAt: Date;
};

export type SubscribeFn<T> = (onData: (items: T[]) => void, onError: (error: Error) => void) => () => void;

function toDate(value: unknown): Date {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === "number" || typeof value === "string") return new Date(value);
  return new Date();
}

/** Newest-first activity from a Firestore collection. */
export function firestoreActivity(path = "activity", max = 20): SubscribeFn<Activity> {
  return (onData, onError) =>
    onSnapshot(
      query(collection(db, path), sortBy("createdAt", "desc"), take(max)),
      (snap) =>
        onData(
          snap.docs.map((d) => {
            const data = d.data();
            return { ...data, id: d.id, createdAt: toDate(data.createdAt) } as Activity;
          }),
        ),
      onError,
    );
}

const ICONS: Record<ActivityKind, React.ComponentType<{ className?: string }>> = {
  create: Plus,
  update: Check,
  delete: Trash2,
  comment: MessageSquare,
  join: UserPlus,
  fire: Flame,
};

const TONES: Record<ActivityKind, string> = {
  create: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  update: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  delete: "bg-flame/10 text-flame",
  comment: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  join: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  fire: "bg-linear-135 from-flame via-ember to-gold text-white",
};

export interface ActivityFeedProps {
  /** Firestore collection of activity docs. */
  path?: string;
  /** Any live source, such as a mock in a test. Wins over `path`. */
  subscribe?: SubscribeFn<Activity>;
  title?: React.ReactNode;
  empty?: React.ReactNode;
  className?: string;
}

/** A timeline of what just happened, kept live from Firestore. */
export function ActivityFeed({
  path = "activity",
  subscribe,
  title = "Recent activity",
  empty = <p className="py-8 text-center text-sm text-muted-foreground">Nothing has happened yet.</p>,
  className,
}: ActivityFeedProps) {
  const [items, setItems] = React.useState<Activity[] | null>(null);
  const [error, setError] = React.useState<Error | null>(null);

  const source = React.useMemo(() => subscribe ?? firestoreActivity(path), [subscribe, path]);
  React.useEffect(() => {
    return source(
      (next) => {
        setItems(next);
        setError(null);
      },
      (e) => setError(e),
    );
  }, [source]);

  return (
    <section className={cn("w-full max-w-md rounded-2xl border border-border bg-card p-5", className)}>
      <header className="flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-linear-135 from-flame via-ember to-gold text-white">
          <Pulse className="size-4" />
        </span>
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </header>

      <div className="mt-5">
        {error ? (
          <p role="alert" className="text-sm text-flame">Couldn&apos;t load activity. Check your rules and try again.</p>
        ) : !items ? (
          <div className="space-y-4" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3">
                <span className="size-8 shrink-0 animate-pulse rounded-lg bg-muted" />
                <span className="mt-1 h-3 flex-1 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          empty
        ) : (
          <ol className="relative space-y-5 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-border">
            {items.map((item) => {
              const kind = item.kind ?? "create";
              const Icon = ICONS[kind] ?? Pulse;
              return (
                <li key={item.id} className="relative flex gap-3">
                  <span className={cn("z-10 grid size-8 shrink-0 place-items-center rounded-lg", TONES[kind] ?? TONES.create)}>
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm leading-snug text-foreground">
                      <b className="font-semibold">{item.actor}</b> {item.action}{" "}
                      {item.target && <b className="font-medium text-ember">{item.target}</b>}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{timeAgo(item.createdAt)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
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
