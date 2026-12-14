"use client";

import * as React from "react";
import { Timestamp, collection, limit as take, onSnapshot, orderBy as sortBy, query } from "firebase/firestore";
import { database } from "@/lib/firebase";
import { db } from "@/hooks/useDB";
import { subscribeToData } from "@/hooks/useRealtimeDB";
import { cn } from "@/lib/utils";

export type LiveDoc<T> = T & { id: string };
export type SubscribeFn<T> = (onData: (docs: LiveDoc<T>[]) => void, onError: (error: Error) => void) => () => void;

// Same shape as the template's getCollection: Firestore Timestamps come back as Dates.
function toDates(data: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) out[k] = v instanceof Timestamp ? v.toDate() : v;
  return out;
}

/** Firestore, kept live with onSnapshot on the template's `db`. */
export function firestoreCollection<T>(
  path: string,
  options: { orderBy?: string; direction?: "asc" | "desc"; limit?: number } = {},
): SubscribeFn<T> {
  return (onData, onError) => {
    const parts = [
      ...(options.orderBy ? [sortBy(options.orderBy, options.direction ?? "desc")] : []),
      ...(options.limit ? [take(options.limit)] : []),
    ];
    return onSnapshot(
      query(collection(db, path), ...parts),
      (snap) => onData(snap.docs.map((d) => ({ ...(toDates(d.data()) as T), id: d.id }))),
      onError,
    );
  };
}

/** Realtime Database, through the template's `subscribeToData`. Each child of `path` becomes a row. */
export function realtimeList<T>(path: string): SubscribeFn<T> {
  return (onData) => {
    let live = true;
    const stop: unknown = subscribeToData<Record<string, T>>(database, path, (value) => {
      if (!live) return;
      onData(Object.entries(value ?? {}).map(([id, v]) => ({ ...(v as T), id })));
    });
    return () => {
      live = false;
      // create-forgestack 2.3+ returns the unsubscribe; older templates don't, so we just stop listening.
      if (typeof stop === "function") stop();
    };
  };
}

export interface LiveListProps<T> {
  /** Firestore collection path, like "todos" or `users/${uid}/notes`. */
  path?: string;
  /** Read from Realtime Database instead of Firestore. */
  source?: "firestore" | "realtime";
  orderBy?: string;
  direction?: "asc" | "desc";
  limit?: number;
  /** Any other live source, such as Realtime Database or a mock. Wins over `path`. */
  subscribe?: SubscribeFn<T>;
  renderItem: (doc: LiveDoc<T>) => React.ReactNode;
  /** Shown when the list is empty. */
  empty?: React.ReactNode;
  /** Number of skeleton rows while loading. */
  skeletonRows?: number;
  className?: string;
}

/** A list that stays in sync with the database, with loading, empty and error states built in. */
export function LiveList<T>({
  path,
  source: kind = "firestore",
  orderBy,
  direction,
  limit,
  subscribe,
  renderItem,
  empty = <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nothing here yet.</p>,
  skeletonRows = 3,
  className,
}: LiveListProps<T>) {
  const [docs, setDocs] = React.useState<LiveDoc<T>[] | null>(null);
  const [error, setError] = React.useState<Error | null>(null);
  const [source] = React.useState(
    () =>
      subscribe ??
      (!path ? null : kind === "realtime" ? realtimeList<T>(path) : firestoreCollection<T>(path, { orderBy, direction, limit })),
  );

  React.useEffect(() => {
    if (!source) return;
    return source(
      (d) => {
        setDocs(d);
        setError(null);
      },
      (e) => setError(e),
    );
  }, [source]);

  if (error)
    return (
      <div role="alert" className={cn("rounded-2xl border border-flame/30 bg-flame/5 px-4 py-3 text-sm text-flame", className)}>
        Couldn&apos;t load this list. {error.message.includes("permission") ? "Check your Firestore rules." : "Try again."}
      </div>
    );

  if (!docs)
    return (
      <ul className={cn("divide-y divide-border overflow-hidden rounded-2xl border border-border", className)} aria-busy="true">
        {Array.from({ length: skeletonRows }, (_, i) => (
          <li key={i} className="flex items-center gap-3 px-4 py-3.5">
            <span className="size-8 animate-pulse rounded-full bg-muted" />
            <span className="h-3 flex-1 animate-pulse rounded bg-muted" style={{ maxWidth: `${70 - i * 12}%` }} />
          </li>
        ))}
      </ul>
    );

  if (!docs.length) return <div className={cn("rounded-2xl border border-dashed border-border", className)}>{empty}</div>;

  return (
    <ul data-slot="live-list" className={cn("divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card", className)}>
      {docs.map((d) => (
        <li key={d.id} className="animate-in fade-in">
          {renderItem(d)}
        </li>
      ))}
    </ul>
  );
}
