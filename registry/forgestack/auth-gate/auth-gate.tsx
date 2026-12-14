"use client";

import * as React from "react";
import type { User } from "firebase/auth";

/** The signed-in Firebase user, or null. `loading` is true until Firebase has checked. */
export function useAuthUser() {
  const [state, setState] = React.useState<{ user: User | null; loading: boolean }>({ user: null, loading: true });

  React.useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;
    Promise.all([import("firebase/auth"), import("@/lib/firebase")]).then(([{ onAuthStateChanged }, { auth }]) => {
      if (cancelled) return;
      unsubscribe = onAuthStateChanged(auth, (user) => setState({ user, loading: false }));
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  return state;
}

export interface AuthGateProps {
  children: React.ReactNode | ((user: User) => React.ReactNode);
  /** Shown to signed-out visitors, like an `<AuthCard />` or a redirect. */
  fallback?: React.ReactNode;
  /** Shown while Firebase checks the session. Defaults to a quiet skeleton. */
  loading?: React.ReactNode;
}

/**
 * Shows its children only to signed-in users. This is a client-side check for the UI;
 * protect the data itself with Firestore and Storage security rules.
 */
export function AuthGate({ children, fallback = null, loading }: AuthGateProps) {
  const { user, loading: checking } = useAuthUser();
  return <AuthGateView user={user} checking={checking} fallback={fallback} loading={loading}>{children}</AuthGateView>;
}

/** The same gate without Firebase, for tests and previews: pass the user yourself. */
export function AuthGateView({
  user,
  checking = false,
  children,
  fallback = null,
  loading,
}: AuthGateProps & { user: User | null; checking?: boolean }) {
  if (checking)
    return (
      <>
        {loading ?? (
          <div className="grid gap-3" aria-busy="true" aria-label="Checking your session">
            <div className="h-5 w-40 animate-pulse rounded-md bg-muted" />
            <div className="h-24 animate-pulse rounded-xl bg-muted" />
          </div>
        )}
      </>
    );
  if (!user) return <>{fallback}</>;
  return <>{typeof children === "function" ? children(user) : children}</>;
}
