"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { Timestamp, collection, onSnapshot, orderBy as sortBy, limit as take, query } from "firebase/firestore";
import { addData, db } from "@/hooks/useDB";
import { useUser } from "@/context/usercontext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type Review = {
  id: string;
  uid: string;
  author: string;
  photoURL?: string | null;
  rating: number;
  text: string;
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

/** Latest reviews from a Firestore collection, by createdAt. */
export function firestoreReviews(path = "reviews", max = 20): SubscribeFn<Review> {
  return (onData, onError) =>
    onSnapshot(
      query(collection(db, path), sortBy("createdAt", "desc"), take(max)),
      (snap) =>
        onData(
          snap.docs.map((d) => {
            const data = d.data();
            return { ...data, id: d.id, createdAt: toDate(data.createdAt) } as Review;
          }),
        ),
      onError,
    );
}

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(value) ? "fill-gold text-gold" : "text-muted-foreground/40"} />
      ))}
    </span>
  );
}

export interface ReviewCardProps {
  /** Firestore collection of reviews. */
  path?: string;
  /** Any live source, such as a mock. Wins over `path`. */
  subscribe?: SubscribeFn<Review>;
  /** Write your own review. Defaults to addData into `path`. */
  onSubmit?: (rating: number, text: string) => Promise<void> | void;
  user?: PartUser | null;
  title?: React.ReactNode;
  className?: string;
}

/** Ratings with a live average, a distribution and a form to leave your own review. */
export function ReviewCard({ path = "reviews", subscribe, onSubmit, user, title = "Reviews", className }: ReviewCardProps) {
  const context = useUser();
  const current = user !== undefined ? user : context.user;
  const [items, setItems] = React.useState<Review[] | null>(null);
  const [error, setError] = React.useState<Error | null>(null);
  const [rating, setRating] = React.useState(0);
  const [hover, setHover] = React.useState(0);
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);

  const source = React.useMemo(() => subscribe ?? firestoreReviews(path), [subscribe, path]);
  React.useEffect(() => {
    return source(
      (next) => {
        setItems(next);
        setError(null);
      },
      (e) => setError(e),
    );
  }, [source]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!rating || !text.trim() || !current || busy) return;
    setBusy(true);
    setNotice(null);
    try {
      if (onSubmit) {
        await onSubmit(rating, text.trim());
      } else {
        const result = await addData(path, {
          uid: current.uid,
          author: current.displayName || current.email || "You",
          photoURL: current.photoURL ?? "",
          rating,
          text: text.trim(),
          createdAt: new Date(),
        });
        if (!result.success) throw result.error ?? new Error("Couldn't save your review.");
      }
      setRating(0);
      setText("");
      setNotice("Thanks for the review!");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Couldn't save your review.");
    } finally {
      setBusy(false);
    }
  };

  const reviews = items ?? [];
  const average = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  return (
    <section className={cn("w-full max-w-md rounded-2xl border border-border bg-card p-5", className)}>
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {reviews.length > 0 && (
          <span className="flex items-center gap-1.5">
            <b className="text-2xl font-bold tabular-nums tracking-tight text-foreground">{average.toFixed(1)}</b>
            <Stars value={average} />
            <span className="text-xs text-muted-foreground">({reviews.length})</span>
          </span>
        )}
      </header>

      {error ? (
        <p role="alert" className="mt-5 text-sm text-flame">Couldn&apos;t load reviews. Check your rules and try again.</p>
      ) : reviews.length > 0 && (
        <div className="mt-4 space-y-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter((r) => r.rating === star).length;
            return (
              <div key={star} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="w-3 tabular-nums">{star}</span>
                <Star className="size-3 fill-gold/60 text-gold/60" />
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-linear-90 from-flame via-ember to-gold" style={{ width: `${(count / reviews.length) * 100}%` }} />
                </span>
                <span className="w-4 text-right tabular-nums">{count}</span>
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-2.5 border-t border-border pt-4">
        <p className="text-xs font-medium text-foreground">Leave a review</p>
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              onMouseEnter={() => setHover(i)}
              onClick={() => setRating(i)}
              aria-label={`${i} star${i === 1 ? "" : "s"}`}
              className="rounded p-0.5 transition hover:scale-110"
            >
              <Star className={cn("size-6", i <= (hover || rating) ? "fill-gold text-gold" : "text-muted-foreground/40")} />
            </button>
          ))}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What did you think?"
          rows={2}
          className="w-full resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ember focus:ring-2 focus:ring-ember/20"
        />
        <Button type="submit" size="sm" disabled={!current || !rating || !text.trim() || busy} className="rounded-lg">
          {busy ? "Posting…" : "Post review"}
        </Button>
        {!current && <p className="text-xs text-muted-foreground">Sign in to leave a review.</p>}
        {notice && <p role="status" className="text-xs text-ember">{notice}</p>}
      </form>

      {reviews.length > 0 && (
        <ul className="mt-5 space-y-3 border-t border-border pt-4">
          {reviews.slice(0, 4).map((r) => (
            <li key={r.id} className="flex gap-3">
              <Avatar className="size-8 shrink-0">
                <AvatarImage src={r.photoURL || undefined} alt="" />
                <AvatarFallback className="bg-muted text-[10px] font-semibold text-foreground">{r.author.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-foreground">{r.author}</span>
                  <Stars value={r.rating} size={11} />
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{r.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
