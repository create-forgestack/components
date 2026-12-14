"use client";

import * as React from "react";
import { ArrowRight, FolderOpen, Plus, Rocket } from "lucide-react";
import { FireButton, fireButtonClasses } from "@/registry/forgestack/fire-button/fire-button";
import { Keycap, KeyCombo } from "@/registry/forgestack/keycap/keycap";
import { CopyButton } from "@/registry/forgestack/copy-button/copy-button";
import { CodeBlock } from "@/registry/forgestack/code-block/code-block";
import { Terminal } from "@/registry/forgestack/terminal/terminal";
import { StatusPill } from "@/registry/forgestack/status-pill/status-pill";
import { StatCard } from "@/registry/forgestack/stat-card/stat-card";
import { PasswordInput } from "@/registry/forgestack/password-input/password-input";
import { EmptyState } from "@/registry/forgestack/empty-state/empty-state";
import { GridPaper } from "@/registry/forgestack/grid-paper/grid-paper";

export function FireButtonDemo() {
  const [loading, setLoading] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <FireButton>
          <Rocket /> Deploy
        </FireButton>
        <FireButton variant="ink">Get started</FireButton>
        <FireButton variant="outline">Docs</FireButton>
        <FireButton variant="ghost">Cancel</FireButton>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <FireButton
          size="lg"
          loading={loading}
          onClick={() => {
            setLoading(true);
            setTimeout(() => setLoading(false), 1600);
          }}
        >
          Click to load
        </FireButton>
        <FireButton size="icon" variant="outline" aria-label="Add">
          <Plus />
        </FireButton>
        <a href="#" className={fireButtonClasses({ variant: "outline", size: "sm" })}>
          A link <ArrowRight />
        </a>
      </div>
    </div>
  );
}

export function KeycapDemo() {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <p className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
        Ship in <Keycap size="lg" className="text-4xl sm:text-5xl">days</Keycap>.
      </p>
      <p className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
        Search <KeyCombo keys={["⌘", "K"]} /> · Save <KeyCombo keys={["Ctrl", "S"]} /> · Close <Keycap size="sm">Esc</Keycap>
      </p>
    </div>
  );
}

export function CopyButtonDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center gap-2 rounded-xl border border-border bg-background py-1 pl-3 pr-1 font-mono text-sm text-foreground">
        <span className="text-ember">$</span>
        <span className="flex-1 truncate">npx create-forgestack my-app</span>
        <CopyButton value="npx create-forgestack my-app" />
      </div>
      <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background py-1 pl-3 pr-1 text-sm text-foreground">
        <span className="truncate text-muted-foreground">API key: fs_live_8f2c…a91d</span>
        <CopyButton value="fs_live_8f2c0000a91d" showLabel />
      </div>
    </div>
  );
}

const FIREBASE_TS = `import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Values come from .env.local, written by create-forgestack.
const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
});

export const auth = getAuth(app);
export const db = getFirestore(app);`;

export function CodeBlockDemo() {
  return (
    <CodeBlock className="w-full max-w-xl" filename="src/lib/firebase.ts" language="ts" code={FIREBASE_TS} lineNumbers highlight={[11, 12]} />
  );
}

export const TERMINAL_LINES = [
  { type: "command", text: "npx create-forgestack my-app" },
  { type: "output", text: " ForgeStack CLI ", tone: "fire" },
  { type: "output", text: "Scaffolding your Firebase + Next.js project...", tone: "warn" },
  { type: "prompt", text: "Firebase Project ID:", answer: "my-app" },
  { type: "output", text: "🔑 Firebase config saved to my-app/.env.local", tone: "muted" },
  { type: "output", text: "✅ Project setup complete!", tone: "success" },
  { type: "command", text: "cd my-app && npm run dev" },
  { type: "output", text: "▲ Next.js 16.5.1 ready on http://localhost:3000" },
] as const;

export function TerminalDemo() {
  return <Terminal className="w-full max-w-xl" title="~/code" lines={[...TERMINAL_LINES]} />;
}

export function StatusPillDemo() {
  const rows = [
    { name: "main · a4f91c2", when: "2m ago", status: "live" as const },
    { name: "feat/auth · 77be0d1", when: "just now", status: "building" as const },
    { name: "fix/rules · 0c3e5aa", when: "in queue", status: "queued" as const },
    { name: "chore/deps · 9d12f04", when: "1h ago", status: "failed" as const },
  ];
  return (
    <div className="w-full max-w-md divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      {rows.map((r) => (
        <div key={r.name} className="flex items-center gap-3 px-4 py-3 text-sm">
          <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-foreground">{r.name}</span>
          <span className="hidden text-xs text-muted-foreground sm:block">{r.when}</span>
          <StatusPill status={r.status} />
        </div>
      ))}
    </div>
  );
}

export function StatCardDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
      <StatCard label="Monthly revenue" value="₹84,200" delta={12.4} deltaLabel="vs last month" trend={[12, 14, 13, 17, 16, 21, 24, 23, 29]} />
      <StatCard label="Sign-ups" value="1,284" delta={4.1} deltaLabel="this week" trend={[30, 28, 35, 33, 40, 38, 44]} />
      <StatCard label="Churn" value="2.1%" delta={-0.6} invert deltaLabel="vs last month" trend={[3.4, 3.1, 3.2, 2.8, 2.6, 2.4, 2.1]} />
    </div>
  );
}

export function PasswordInputDemo() {
  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <label htmlFor="pw-demo" className="text-sm font-medium text-foreground">
        New password
      </label>
      <PasswordInput id="pw-demo" meter placeholder="Try typing one" autoComplete="new-password" />
    </div>
  );
}

export function EmptyStateDemo() {
  return (
    <EmptyState
      className="w-full max-w-lg bg-background"
      icon={<FolderOpen className="text-ember" />}
      title="No projects yet"
      description="Projects keep your Firestore data, uploads and team in one place. Make your first one, it takes a few seconds."
      action={
        <>
          <FireButton size="sm">
            <Plus /> New project
          </FireButton>
          <FireButton size="sm" variant="ghost">
            Import
          </FireButton>
        </>
      }
    />
  );
}

export function GridPaperDemo() {
  return (
    <div className="relative grid h-56 w-full max-w-lg place-items-center overflow-hidden rounded-2xl border border-border bg-background">
      <GridPaper cell={32} fade="center" className="text-foreground/10" />
      <div className="relative text-center">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Behind any section</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-foreground">Graph paper</p>
      </div>
    </div>
  );
}
