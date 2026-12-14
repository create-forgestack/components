"use client";

import * as React from "react";
import { deleteField, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "@/hooks/useDB";
import { useUser } from "@/context/usercontext";
import { cn } from "@/lib/utils";

export type Reaction = { id: string; emoji: string; label: string };
export type ReactionState = { reactions: Record<string, string> };

export const DEFAULT_REACTIONS: Reaction[] = [
  { id: "like", emoji: "👍", label: "Like" },
  { id: "love", emoji: "❤️", label: "Love" },
  { id: "fire", emoji: "🔥", label: "Fire" },
  { id: "party", emoji: "🎉", label: "Celebrate" },
];

export type SubscribeFn<T> = (onData: (value: T | null) => void, onError: (error: Error) => void) => () => void;
export type PartUser = { uid: string; displayName?: string | null; email?: string | null; photoURL?: string | null };

/** Live reaction counts from one doc shaped { reactions: { uid: reactionId } }. */
export function firestoreReactions(path: string): SubscribeFn<ReactionState> {
  return (onData, onError) =>
    onSnapshot(doc(db, path), (snap) => onData(snap.exists() ? (snap.data() as ReactionState) : null), onError);
}

export interface ReactionBarProps {
  /** Firestore doc that holds the reactions map. */
  path?: string;
  /** Which reactions to offer. */
  reactions?: Reaction[];
  /** Static value for previews and tests. Wins over `subscribe` and `path`. */
  value?: ReactionState;
  /** Any live source. Wins over `path`. */
  subscribe?: SubscribeFn<ReactionState>;
  /** React yourself. Defaults to writing reactions.<uid> with updateDoc; tapping again removes it. */
  onReact?: (id: string) => Promise<void> | void;
  user?: PartUser | null;
  className?: string;
}

/** A row of emoji reactions with live counts. One reaction per person, toggleable. */
export function ReactionBar({
  path = "reactions/welcome",
  reactions = DEFAULT_REACTIONS,
  value,
  subscribe,
  onReact,
  user,
  className,
}: ReactionBarProps) {
  const context = useUser();
  const current = user !== undefined ? user : context.user;

  const source = React.useMemo(() => (value ? null : subscribe ?? firestoreReactions(path)), [value, subscribe, path]);
  const [live, setLive] = React.useState<ReactionState | null>(value ?? null);
  const [error, setError] = React.useState<Error | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!source) return;
    return source(
      (next) => {
        setLive(next);
        setError(null);
      },
      (e) => setError(e),
    );
  }, [source]);

  const data = value ?? live;
  const votes = data?.reactions ?? {};
  const mine = current ? votes[current.uid] : undefined;

  const react = async (id: string) => {
    if (!current || busy) return;
    setBusy(true);
    try {
      if (onReact) {
        await onReact(id);
      } else {
        const same = mine === id;
        await updateDoc(doc(db, path), { [`reactions.${current.uid}`]: same ? deleteField() : id });
      }
      if (value) {
        const next = { ...votes };
        if (mine === id) delete next[current.uid];
        else next[current.uid] = id;
        setLive({ reactions: next });
      }
    } catch {
      // The live snapshot will put the button back.
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p role="alert" className={cn("text-xs text-flame", className)}>Couldn&apos;t load reactions.</p>;
  if (!data) return <div className={cn("flex gap-2", className)} aria-busy="true">{[0, 1, 2, 3].map((i) => <span key={i} className="h-9 w-16 animate-pulse rounded-full bg-muted" />)}</div>;

  return (
    <div className={cn("flex flex-wrap gap-2", className)} role="group" aria-label="Reactions">
      {reactions.map((r) => {
        const count = Object.values(votes).filter((id) => id === r.id).length;
        const selected = mine === r.id;
        return (
          <button
            key={r.id}
            type="button"
            onClick={() => react(r.id)}
            disabled={!current || busy}
            aria-pressed={selected}
            title={r.label}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm transition active:scale-95",
              selected
                ? "border-ember/60 bg-linear-135 from-flame/10 via-ember/10 to-gold/10 shadow-[0_0_0_1px_rgb(255_90_0/0.15)]"
                : "border-border bg-card hover:border-ember/40 hover:bg-muted/50",
              !current && "cursor-not-allowed opacity-60",
            )}
          >
            <span className="text-base leading-none">{r.emoji}</span>
            <span className="tabular-nums text-foreground">{count}</span>
            <span className="sr-only">{r.label}</span>
          </button>
        );
      })}
      {!current && <span className="self-center text-xs text-muted-foreground">Sign in to react.</span>}
    </div>
  );
}
