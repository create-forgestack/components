"use client";

import * as React from "react";
import { useUser } from "@/context/usercontext";

type ForgeUser = NonNullable<ReturnType<typeof useUser>["user"]>;

export interface AuthGateProps {
  children: React.ReactNode | ((user: ForgeUser) => React.ReactNode);
  /** Shown to signed-out visitors, like an `<AuthCard />` or a redirect. */
  fallback?: React.ReactNode;
  /** Shown while Firebase checks the session. Defaults to a quiet skeleton. */
  loading?: React.ReactNode;
}

/**
 * Shows its children only to signed-in users, using the ForgeStack user context (`useUser()`).
 * It hides UI only: protect the data with Firestore and Storage security rules.
 */
export function AuthGate(props: AuthGateProps) {
  // `loading` arrived in create-forgestack 2.3; older templates don't have it.
  const { user, loading } = useUser() as ReturnType<typeof useUser> & { loading?: boolean };
  return <AuthGateView {...props} user={user} checking={loading ?? false} />;
}

/** The same gate with the user passed in, for tests and previews. */
export function AuthGateView({
  user,
  checking = false,
  children,
  fallback = null,
  loading,
}: AuthGateProps & { user: ForgeUser | null; checking?: boolean }) {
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
