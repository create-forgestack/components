"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type JoinFn = (email: string) => Promise<unknown>;

/**
 * Default: saves to Firestore at `<collection>/<email>`, so signing up twice doesn't make two entries.
 * Allow `create` (not `update` or `read`) on that collection in your security rules.
 */
export function firestoreJoin(collectionName = "waitlist"): JoinFn {
  return async (email) => {
    const [{ doc, setDoc, serverTimestamp }, { db }] = await Promise.all([import("firebase/firestore"), import("@/lib/firebase")]);
    await setDoc(doc(db, collectionName, email.toLowerCase()), {
      email: email.toLowerCase(),
      createdAt: serverTimestamp(),
      referrer: typeof document !== "undefined" ? document.referrer || null : null,
    });
  };
}

export interface WaitlistFormProps {
  /** Firestore collection for the default handler. */
  collectionName?: string;
  /** Swap in your own handler (an API route, Resend, a mock). */
  onJoin?: JoinFn;
  buttonLabel?: string;
  /** Shown after a successful sign-up. */
  successMessage?: React.ReactNode;
  /** Small text under the form, like "No spam. Unsubscribe any time." */
  note?: React.ReactNode;
  className?: string;
}

export function WaitlistForm({
  collectionName = "waitlist",
  onJoin,
  buttonLabel = "Join the waitlist",
  successMessage = "You're on the list. We'll email you when it's your turn.",
  note,
  className,
}: WaitlistFormProps) {
  const [state, setState] = React.useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = React.useState("");
  const join = onJoin ?? firestoreJoin(collectionName);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("error");
      setError("That doesn't look like an email address.");
      return;
    }
    setState("busy");
    try {
      await join(email);
      setState("done");
    } catch (err) {
      // A second sign-up with the same email is refused by rules that only allow `create`: treat it as done.
      if ((err as { code?: string })?.code === "permission-denied") return setState("done");
      setState("error");
      setError("Couldn't save that just now. Try again in a moment.");
    }
  }

  if (state === "done")
    return (
      <div
        role="status"
        data-slot="waitlist-form"
        className={cn("flex w-full max-w-md items-center gap-3 rounded-2xl border border-border bg-card p-3 pr-4 text-sm", className)}
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-linear-100 from-flame via-ember to-gold text-white">
          <Check className="size-4" />
        </span>
        <span className="text-foreground">{successMessage}</span>
      </div>
    );

  return (
    <form data-slot="waitlist-form" onSubmit={submit} noValidate className={cn("w-full max-w-md", className)}>
      <div
        className={cn(
          "flex flex-col gap-2 rounded-2xl border border-border bg-background p-1.5 shadow-sm transition focus-within:border-ember focus-within:ring-3 focus-within:ring-ember/15 sm:flex-row",
          state === "error" && "border-flame",
        )}
      >
        <label htmlFor="waitlist-email" className="sr-only">
          Email
        </label>
        <input
          id="waitlist-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={state === "error" || undefined}
          onChange={() => state === "error" && setState("idle")}
          className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={state === "busy"}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-linear-100 from-flame via-ember to-gold px-4 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.28)] transition hover:brightness-110 disabled:opacity-70"
        >
          {state === "busy" ? "Joining…" : buttonLabel}
        </button>
      </div>
      <p className={cn("mt-2 min-h-5 px-1 text-xs", state === "error" ? "text-flame" : "text-muted-foreground")} role={state === "error" ? "alert" : undefined}>
        {state === "error" ? error : note}
      </p>
    </form>
  );
}
