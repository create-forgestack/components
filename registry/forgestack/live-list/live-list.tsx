"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type LiveDoc<T> = T & { id: string };
export type SubscribeFn<T> = (onData: (docs: LiveDoc<T>[]) => void, onError: (error: Error) => void) => () => void;

/** Default source: a Firestore collection, kept live with onSnapshot. */
export function firestoreCollection<T>(
  path: string,
  options: { orderBy?: string; direction?: "asc" | "desc"; limit?: number } = {},
): SubscribeFn<T> {
  return (onData, onError) => {
    let stop = () => {};
    let cancelled = false;
    Promise.all([import("firebase/firestore"), import("@/lib/firebase")])
      .then(([fs, { db }]) => {
        if (cancelled) return;
        const parts = [
          ...(options.orderBy ? [fs.orderBy(options.orderBy, options.direction ?? "desc")] : []),
          ...(options.limit ? [fs.limit(options.limit)] : []),
        ];
        stop = fs.onSnapshot(
          fs.query(fs.collection(db, path), ...parts),
          (snap) => onData(snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }))),
          onError,
        );
      })
      .catch(onError);
    return () => {
      cancelled = true;
      stop();
    };
  };
}

export interface LiveListProps<T> {
  /** Firestore collection path, like "todos" or `users/${uid}/notes`. */
  path?: string;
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
  const [source] = React.useState(() => subscribe ?? (path ? firestoreCollection<T>(path, { orderBy, direction, limit }) : null));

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
