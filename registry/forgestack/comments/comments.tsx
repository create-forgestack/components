"use client";

import * as React from "react";
import { MessageCircle, Send } from "lucide-react";
import { Timestamp, collection, onSnapshot, orderBy as sortBy, query } from "firebase/firestore";
import { addData, db } from "@/hooks/useDB";
import { useUser } from "@/context/usercontext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type Comment = {
  id: string;
  uid: string;
  author: string;
  text: string;
  createdAt: Date;
  photoURL?: string | null;
};

/** Same live-source shape as the template's other list parts, so mocks drop straight in. */
export type SubscribeFn<T> = (onData: (items: T[]) => void, onError: (error: Error) => void) => () => void;

export type PartUser = { uid: string; displayName?: string | null; email?: string | null; photoURL?: string | null };

function toDate(value: unknown): Date {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === "number" || typeof value === "string") return new Date(value);
  return new Date();
}

/** A live comment thread from a Firestore collection, oldest first. */
export function firestoreComments(path: string): SubscribeFn<Comment> {
  return (onData, onError) =>
    onSnapshot(
      query(collection(db, path), sortBy("createdAt", "asc")),
      (snap) =>
        onData(
          snap.docs.map((d) => {
            const data = d.data();
            return { ...data, id: d.id, createdAt: toDate(data.createdAt) } as Comment;
          }),
        ),
      onError,
    );
}

/** "just now", "4m ago", "2d ago" — short enough for a chat row. */
export function timeAgo(value: Date): string {
  const seconds = Math.max(0, Math.floor((Date.now() - value.getTime()) / 1000));
  if (seconds < 45) return "just now";
  const units: [number, string][] = [
    [31536000, "y"],
    [2592000, "mo"],
    [604800, "w"],
    [86400, "d"],
    [3600, "h"],
    [60, "m"],
  ];
  for (const [size, label] of units) if (seconds >= size) return `${Math.floor(seconds / size)}${label} ago`;
  return "just now";
}

export interface CommentsProps {
  /** Firestore collection, like `posts/post-1/comments`. */
  path?: string;
  /** Any live source. Wins over `path`, so you can pass a mock in tests. */
  subscribe?: SubscribeFn<Comment>;
  /** Sends a comment. Defaults to addData into `path` as the signed-in user. */
  onSend?: (text: string) => Promise<void> | void;
  /** Pass one to show a specific person (preview, server render); otherwise useUser() is used. */
  user?: PartUser | null;
  title?: React.ReactNode;
  placeholder?: string;
  empty?: React.ReactNode;
  className?: string;
}

/** A real-time comment thread with an avatar, name, time and a composer. */
export function Comments({
  path = "comments",
  subscribe,
  onSend,
  user,
  title = "Comments",
  placeholder = "Add a comment…",
  empty = <p className="py-8 text-center text-sm text-muted-foreground">Be the first to say something.</p>,
  className,
}: CommentsProps) {
  const context = useUser();
  const current = user !== undefined ? user : context.user;

  const source = React.useMemo(
    () => subscribe ?? firestoreComments(path),
    [subscribe, path],
  );
  const [items, setItems] = React.useState<Comment[] | null>(null);
  const [error, setError] = React.useState<Error | null>(null);
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    return source(
      (next) => {
        setItems(next);
        setError(null);
      },
      (e) => setError(e),
    );
  }, [source]);

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = text.trim();
    if (!value || busy) return;
    setBusy(true);
    setNotice(null);
    try {
      if (onSend) {
        await onSend(value);
      } else {
        if (!current) throw new Error("Sign in to comment.");
        const result = await addData(path, {
          uid: current.uid,
          author: current.displayName || current.email || "You",
          photoURL: current.photoURL ?? "",
          text: value,
          createdAt: new Date(),
        });
        if (!result.success) throw result.error ?? new Error("Couldn't post your comment.");
      }
      setText("");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Couldn't post your comment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={cn("w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card", className)}>
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="grid size-8 place-items-center rounded-lg bg-linear-135 from-flame via-ember to-gold text-white">
          <MessageCircle className="size-4" />
        </span>
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {items && <span className="ml-auto text-xs tabular-nums text-muted-foreground">{items.length}</span>}
      </header>

      {error ? (
        <p role="alert" className="px-4 py-6 text-center text-sm text-flame">
          Couldn&apos;t load comments. Check your Firestore rules and try again.
        </p>
      ) : !items ? (
        <ul aria-busy="true" className="space-y-4 px-4 py-5">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex gap-3">
              <span className="size-8 shrink-0 animate-pulse rounded-full bg-muted" />
              <span className="flex-1 space-y-2">
                <span className="block h-3 w-24 animate-pulse rounded bg-muted" />
                <span className="block h-3 w-full animate-pulse rounded bg-muted" />
              </span>
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        empty
      ) : (
        <ul className="max-h-80 divide-y divide-border overflow-y-auto">
          {items.map((c) => (
            <li key={c.id} className="flex gap-3 px-4 py-3.5">
              <Avatar className="size-8 shrink-0">
                <AvatarImage src={c.photoURL ?? undefined} alt="" />
                <AvatarFallback className="bg-muted text-[11px] font-semibold text-foreground">
                  {(c.author || "?").slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="truncate text-sm font-medium text-foreground">{c.author}</span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(c.createdAt)}</span>
                </div>
                <p className="mt-0.5 break-words text-sm leading-relaxed text-muted-foreground">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={send} className="flex gap-2 border-t border-border p-3">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={current ? placeholder : "Sign in to comment"}
          disabled={!current || busy}
          aria-label="New comment"
          className="h-9 flex-1 rounded-lg"
        />
        <Button type="submit" size="icon" disabled={!current || busy || !text.trim()} className="size-9 shrink-0 rounded-lg">
          <Send className="size-4" />
          <span className="sr-only">Post comment</span>
        </Button>
      </form>
      {notice && <p role="alert" className="px-3 pb-3 text-xs text-flame">{notice}</p>}
    </section>
  );
}
