"use client";

import * as React from "react";
import { BarChart3, Check } from "lucide-react";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "@/hooks/useDB";
import { useUser } from "@/context/usercontext";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type PollOption = { id: string; label: string };
export type PollState = { question: string; options: PollOption[]; votes: Record<string, string> };

export type SubscribeFn<T> = (onData: (value: T | null) => void, onError: (error: Error) => void) => () => void;
export type PartUser = { uid: string; displayName?: string | null; email?: string | null; photoURL?: string | null };

/** Live poll results from one Firestore doc shaped { question, options, votes: { uid: optionId } }. */
export function firestorePoll(path: string): SubscribeFn<PollState> {
  return (onData, onError) =>
    onSnapshot(
      doc(db, path),
      (snap) => onData(snap.exists() ? (snap.data() as PollState) : null),
      onError,
    );
}

export interface PollCardProps {
  /** Firestore doc, like `polls/welcome`. Votes live at votes.<uid>. */
  path?: string;
  /** A static poll for previews and tests. Wins over `subscribe` and `path`. */
  poll?: PollState;
  /** Any live source. Wins over `path`. */
  subscribe?: SubscribeFn<PollState>;
  /** Vote yourself. Defaults to writing votes.<uid> with updateDoc, so one person gets one vote. */
  onVote?: (optionId: string) => Promise<void> | void;
  user?: PartUser | null;
  title?: React.ReactNode;
  className?: string;
}

/** A poll with live result bars. One vote per signed-in user, changeable until you close it. */
export function PollCard({ path = "polls/welcome", poll, subscribe, onVote, user, title = "Quick poll", className }: PollCardProps) {
  const context = useUser();
  const current = user !== undefined ? user : context.user;

  const source = React.useMemo(() => (poll ? null : subscribe ?? firestorePoll(path)), [poll, subscribe, path]);
  const [live, setLive] = React.useState<PollState | null>(poll ?? null);
  const [error, setError] = React.useState<Error | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!source) return;
    return source(
      (value) => {
        setLive(value);
        setError(null);
      },
      (e) => setError(e),
    );
  }, [source]);

  const data = poll ?? live;
  const votes = data?.votes ?? {};
  const total = Object.keys(votes).length;
  const mine = current ? votes[current.uid] : undefined;

  const vote = async (optionId: string) => {
    if (busy || !current) return;
    setBusy(optionId);
    setNotice(null);
    try {
      if (onVote) {
        await onVote(optionId);
      } else {
        await updateDoc(doc(db, path), { [`votes.${current.uid}`]: optionId });
      }
      if (poll) setLive({ ...poll, votes: { ...votes, [current.uid]: optionId } });
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Couldn't save your vote.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className={cn("w-full max-w-md rounded-2xl border border-border bg-card p-5", className)}>
      <header className="flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-linear-135 from-flame via-ember to-gold text-white">
          <BarChart3 className="size-4" />
        </span>
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{title}</p>
          <h2 className="text-sm font-semibold text-foreground">{data?.question ?? "Loading poll…"}</h2>
        </div>
        {total > 0 && <Badge variant="secondary" className="ml-auto tabular-nums">{total} votes</Badge>}
      </header>

      {error ? (
        <p role="alert" className="mt-5 text-sm text-flame">Couldn&apos;t load the poll. Check your rules and try again.</p>
      ) : !data ? (
        <div className="mt-5 space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-11 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <div className="mt-5 space-y-2.5">
          {data.options.map((option) => {
            const count = Object.values(votes).filter((id) => id === option.id).length;
            const percent = total ? Math.round((count / total) * 100) : 0;
            const selected = mine === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => vote(option.id)}
                disabled={!current || busy !== null}
                aria-pressed={selected}
                className={cn(
                  "relative w-full overflow-hidden rounded-xl border px-3.5 py-3 text-left text-sm transition",
                  selected ? "border-ember/60 bg-ember/5" : "border-border hover:border-ember/40 hover:bg-muted/50",
                  !current && "cursor-not-allowed opacity-60",
                )}
              >
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 bg-linear-90 from-flame/10 via-ember/10 to-gold/10 transition-[width] duration-500"
                  style={{ width: `${percent}%` }}
                />
                <span className="relative flex items-center gap-2">
                  <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border", selected ? "border-ember text-ember" : "border-border text-transparent")}>
                    <Check className="size-3" />
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium text-foreground">{option.label}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">{percent}%</span>
                </span>
              </button>
            );
          })}
          {!current && <p className="pt-1 text-xs text-muted-foreground">Sign in to vote.</p>}
          {notice && <p role="alert" className="text-xs text-flame">{notice}</p>}
        </div>
      )}
    </section>
  );
}
