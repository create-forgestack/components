"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { handleGoogleAuth, handleSignIn, handleSignUp } from "@/hooks/useAuth";
import { addData } from "@/hooks/useDB";
import { useUser } from "@/context/usercontext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Mode = "sign-in" | "sign-up";

/** What each action does. The defaults use the ForgeStack hooks; pass your own to test or to change them. */
export interface AuthHandlers {
  signIn: (email: string, password: string) => Promise<unknown>;
  signUp: (email: string, password: string, name: string) => Promise<unknown>;
  google: () => Promise<unknown>;
  resetPassword: (email: string) => Promise<unknown>;
}

// The template's helpers return { success, error } (create-forgestack 2.3+). Older ones return nothing,
// so for those we check whether Firebase now has a signed-in user.
type HookResult = { success?: boolean; error?: unknown } | void;
function check(result: HookResult) {
  if (result && result.success === false) throw result.error ?? new Error("auth/unknown");
  if (!result && !auth.currentUser) throw Object.assign(new Error("auth/unknown"), { code: "auth/unknown" });
}

export interface AuthCardProps {
  defaultMode?: Mode;
  /** Replace any of the actions. Missing ones use the ForgeStack hooks. */
  handlers?: Partial<AuthHandlers>;
  /** Show the Google button. */
  google?: boolean;
  /** Runs after a successful sign-in or sign-up, for example to redirect. */
  onSuccess?: (mode: Mode | "google") => void;
  brand?: React.ReactNode;
  className?: string;
}

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "That email and password don't match an account.",
  "auth/wrong-password": "That email and password don't match an account.",
  "auth/user-not-found": "There's no account with that email.",
  "auth/email-already-in-use": "There's already an account with that email. Try signing in.",
  "auth/weak-password": "Use at least 6 characters for the password.",
  "auth/invalid-email": "That doesn't look like an email address.",
  "auth/too-many-requests": "Too many tries. Wait a minute and try again.",
  "auth/network-request-failed": "Couldn't reach the server. Check your connection.",
  "auth/popup-blocked": "The browser blocked the Google window. Allow pop-ups and try again.",
  "auth/operation-not-allowed": "This sign-in method isn't turned on in Firebase yet.",
  "auth/unknown": "That didn't work. Check your details and try again.",
};

/** Turns a Firebase Auth error into a sentence a person can act on. */
export function authErrorMessage(error: unknown) {
  const code = (error as { code?: string })?.code ?? "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return null;
  return MESSAGES[code] ?? "Something went wrong. Try again.";
}

export function AuthCard({ defaultMode = "sign-in", handlers, google = true, onSuccess, brand, className }: AuthCardProps) {
  const { setUser } = useUser();

  // The ForgeStack way: the template's auth hooks, plus a users/<uid> profile that UserProvider reads.
  const forgestack: AuthHandlers = {
    signIn: async (email, password) => check(await handleSignIn(email, password)),
    signUp: async (email, password, name) => {
      check(await handleSignUp(email, password));
      const user = auth.currentUser;
      if (!user) return;
      const profile = { uid: user.uid, email, displayName: name, photoURL: user.photoURL ?? "" };
      await addData(`users/${user.uid}`, { ...profile, createdAt: new Date() });
      setUser(profile);
    },
    google: async () => check(await handleGoogleAuth()),
    resetPassword: (email) => sendPasswordResetEmail(auth, email),
  };
  const h = { ...forgestack, ...handlers };

  const [mode, setMode] = React.useState<Mode>(defaultMode);
  const [busy, setBusy] = React.useState<null | "form" | "google" | "reset">(null);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [show, setShow] = React.useState(false);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const ids = React.useId();

  async function run(kind: "form" | "google" | "reset", fn: () => Promise<unknown>, done?: () => void) {
    setBusy(kind);
    setError(null);
    setNotice(null);
    try {
      await fn();
      done?.();
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const name = String(data.get("name") ?? "").trim();
    run(
      "form",
      () => (mode === "sign-in" ? h.signIn(email, password) : h.signUp(email, password, name)),
      () => onSuccess?.(mode),
    );
  }

  function reset() {
    const email = emailRef.current?.value.trim() ?? "";
    if (!email) {
      setError("Type your email first, then we'll send the reset link.");
      emailRef.current?.focus();
      return;
    }
    run("reset", () => h.resetPassword(email), () => setNotice(`If ${email} has an account, a reset link is on its way.`));
  }

  const field = "h-10 rounded-xl focus-visible:border-ember focus-visible:ring-ember/20";

  return (
    <div
      data-slot="auth-card"
      className={cn(
        "relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-[0_24px_60px_-32px_rgb(0_0_0/0.35)] sm:p-8",
        className,
      )}
    >
      <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-linear-100 from-flame via-ember to-gold" />
      {brand && <div className="mb-6">{brand}</div>}
      <h2 className="text-xl font-semibold tracking-tight">{mode === "sign-in" ? "Welcome back" : "Create your account"}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {mode === "sign-in" ? "Sign in to pick up where you left off." : "It takes a few seconds, no card needed."}
      </p>

      <div role="tablist" aria-label="Sign in or create an account" className="mt-6 grid grid-cols-2 rounded-xl bg-muted p-1 text-sm">
        {(["sign-in", "sign-up"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            type="button"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setError(null);
              setNotice(null);
            }}
            className={cn(
              "h-8 rounded-lg font-medium transition",
              mode === m ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m === "sign-in" ? "Sign in" : "Sign up"}
          </button>
        ))}
      </div>

      {google && (
        <>
          <Button
            type="button"
            variant="outline"
            disabled={busy !== null}
            onClick={() => run("google", h.google, () => onSuccess?.("google"))}
            className="mt-5 h-10 w-full gap-2.5 rounded-xl"
          >
            {busy === "google" ? <Spinner /> : <GoogleIcon />}
            Continue with Google
          </Button>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or with email
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      <form onSubmit={submit} className={cn("grid gap-4", !google && "mt-5")}>
        {mode === "sign-up" && (
          <div className="grid gap-1.5">
            <Label htmlFor={`${ids}-name`}>Name</Label>
            <Input id={`${ids}-name`} name="name" autoComplete="name" placeholder="Ada Lovelace" className={field} />
          </div>
        )}
        <div className="grid gap-1.5">
          <Label htmlFor={`${ids}-email`}>Email</Label>
          <Input
            ref={emailRef}
            id={`${ids}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            className={field}
          />
        </div>
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor={`${ids}-password`}>Password</Label>
            {mode === "sign-in" && (
              <button
                type="button"
                onClick={reset}
                disabled={busy !== null}
                className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {busy === "reset" ? "Sending…" : "Forgot it?"}
              </button>
            )}
          </div>
          <div className="relative">
            <Input
              id={`${ids}-password`}
              name="password"
              type={show ? "text" : "password"}
              required
              minLength={6}
              autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
              placeholder={mode === "sign-in" ? "Your password" : "At least 6 characters"}
              className={cn(field, "pr-11")}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-1 my-auto grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {(error || notice) && (
          <p
            role={error ? "alert" : "status"}
            className={cn(
              "rounded-xl px-3 py-2.5 text-sm",
              error ? "bg-flame/8 text-flame dark:text-[#ff8a92]" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
            )}
          >
            {error ?? notice}
          </p>
        )}

        <Button
          type="submit"
          disabled={busy !== null}
          className="h-11 rounded-xl bg-linear-100 from-flame via-ember to-gold font-semibold text-white shadow-[0_12px_28px_-14px_var(--color-flame),inset_0_1px_0_rgb(255_255_255/0.28)] hover:brightness-110 active:translate-y-px disabled:opacity-70"
        >
          {busy === "form" && <Spinner />}
          {mode === "sign-in" ? "Sign in" : "Create account"}
        </Button>
      </form>
    </div>
  );
}

function Spinner() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-4 animate-spin" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1 .7-2.4 1.1-4 1.1-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.7 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z" />
    </svg>
  );
}
