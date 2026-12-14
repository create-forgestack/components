"use client";

import * as React from "react";
import { onDisconnect, ref, serverTimestamp, set, update } from "firebase/database";
import { database } from "@/lib/firebase";
import { subscribeToData } from "@/hooks/useRealtimeDB";
import { useUser } from "@/context/usercontext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export type PresenceUser = {
  uid: string;
  displayName?: string | null;
  photoURL?: string | null;
  online?: boolean;
  lastSeen?: unknown;
};

export type SubscribeFn<T> = (onData: (value: T | null) => void, onError: (error: Error) => void) => () => void;
export type PartUser = { uid: string; displayName?: string | null; email?: string | null; photoURL?: string | null };

// create-forgestack 2.4+ accepts an error callback; older templates take three arguments.
const subscribe4 = subscribeToData as (
  db: typeof database,
  path: string,
  callback: (data: Record<string, PresenceUser> | null) => void,
  onError?: (error: Error) => void,
) => () => void;

/** Who's online from a Realtime Database node of { uid: { displayName, photoURL, online } }. */
export function realtimePresence(path = "presence"): SubscribeFn<Record<string, PresenceUser>> {
  return (onData, onError) => {
    let live = true;
    const stop: unknown = subscribe4(
      database,
      path,
      (value) => {
        if (live) onData(value);
      },
      onError,
    );
    return () => {
      live = false;
      if (typeof stop === "function") stop();
    };
  };
}

/**
 * Publish this person as online, and let Firebase flip them offline when they disconnect.
 * Call the returned function on unmount. Skip this in demos by passing `subscribe`.
 */
export function publishPresence(user: PartUser, path = "presence") {
  const status = ref(database, `${path}/${user.uid}`);
  const payload = {
    uid: user.uid,
    displayName: user.displayName || user.email || "Someone",
    photoURL: user.photoURL ?? "",
    online: true,
    lastSeen: serverTimestamp(),
  };
  // A project that hasn't switched on Realtime Database just stays offline; no unhandled rejection.
  void set(status, payload).catch(() => {});
  void onDisconnect(status)
    .update({ online: false, lastSeen: serverTimestamp() })
    .catch(() => {});
  return async () => {
    try {
      await update(status, { online: false, lastSeen: serverTimestamp() });
    } catch {
      // A lost connection is already handled by onDisconnect.
    }
  };
}

export interface PresenceAvatarsProps {
  user?: PartUser | null;
  /** Realtime Database node. Defaults to `presence`. */
  path?: string;
  /** Any live source. Wins over `path`; also turns off the heartbeat. */
  subscribe?: SubscribeFn<Record<string, PresenceUser>>;
  /** Write this person's online status. Default true unless `subscribe` is passed. */
  heartbeat?: boolean;
  max?: number;
  label?: string;
  className?: string;
}

/** A stack of avatars with a live dot, for "who's here right now". */
export function PresenceAvatars({
  user,
  path = "presence",
  subscribe,
  heartbeat,
  max = 5,
  label = "online now",
  className,
}: PresenceAvatarsProps) {
  const context = useUser();
  const current = user !== undefined ? user : context.user;
  const [people, setPeople] = React.useState<Record<string, PresenceUser> | null>(null);
  const [error, setError] = React.useState<Error | null>(null);

  const source = React.useMemo(() => subscribe ?? realtimePresence(path), [subscribe, path]);
  React.useEffect(() => {
    return source(
      (value) => {
        setPeople(value);
        setError(null);
      },
      (e) => setError(e),
    );
  }, [source]);

  React.useEffect(() => {
    if (!current || subscribe || heartbeat === false) return;
    const stop = publishPresence(current, path);
    return () => {
      void stop();
    };
  }, [current, subscribe, heartbeat, path]);

  const online = Object.values(people ?? {})
    .filter((p) => p.online !== false)
    .sort((a, b) => (a.uid === current?.uid ? -1 : b.uid === current?.uid ? 1 : 0));
  const shown = online.slice(0, max);
  const extra = online.length - shown.length;

  if (error) return null;

  if (!people) {
    return (
      <div className={cn("flex items-center gap-2", className)} aria-busy="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-8 animate-pulse rounded-full bg-muted ring-2 ring-card" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex -space-x-2">
        {shown.map((p) => (
          <span key={p.uid} className="relative" title={p.displayName || p.uid}>
            <Avatar className="size-8 ring-2 ring-card">
              <AvatarImage src={p.photoURL || undefined} alt={p.displayName || "Online"} />
              <AvatarFallback className="bg-muted text-[10px] font-semibold text-foreground">
                {(p.displayName || p.uid).slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card bg-emerald-500" />
          </span>
        ))}
        {extra > 0 && (
          <span className="grid size-8 place-items-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground ring-2 ring-card">
            +{extra}
          </span>
        )}
      </div>
      {online.length > 0 && <span className="text-xs text-muted-foreground"><b className="font-semibold text-foreground">{online.length}</b> {label}</span>}
    </div>
  );
}
