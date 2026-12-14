"use client";

import * as React from "react";
import type { User } from "firebase/auth";
import { CreditCard, FolderOpen, Inbox, LayoutDashboard, Lock, Settings, UserRound, Users } from "lucide-react";
import { AuthCard } from "@/registry/forgestack/auth-card/auth-card";
import { AuthGateView } from "@/registry/forgestack/auth-gate/auth-gate";
import { UploadDropzone } from "@/registry/forgestack/upload-dropzone/upload-dropzone";
import { WaitlistForm } from "@/registry/forgestack/waitlist-form/waitlist-form";
import { LiveList, type SubscribeFn } from "@/registry/forgestack/live-list/live-list";
import { UserMenu } from "@/registry/forgestack/user-menu/user-menu";
import { PricingTable } from "@/registry/forgestack/pricing-table/pricing-table";
import { DashboardShell } from "@/registry/forgestack/dashboard-shell/dashboard-shell";
import { StatusPill } from "@/registry/forgestack/status-pill/status-pill";
import { StatCard } from "@/registry/forgestack/stat-card/stat-card";
import { FireButton } from "@/registry/forgestack/fire-button/fire-button";
import { Comments, type Comment } from "@/registry/forgestack/comments/comments";
import { ProfileCard } from "@/registry/forgestack/profile-card/profile-card";
import { PollCard, type PollState } from "@/registry/forgestack/poll-card/poll-card";
import { NotificationBell, type Notice } from "@/registry/forgestack/notification-bell/notification-bell";
import { PresenceAvatars, type PresenceUser } from "@/registry/forgestack/presence-avatars/presence-avatars";
import { ReactionBar, type ReactionState } from "@/registry/forgestack/reaction-bar/reaction-bar";
import { ActivityFeed, type Activity } from "@/registry/forgestack/activity-feed/activity-feed";
import { ReviewCard, type Review } from "@/registry/forgestack/review-card/review-card";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const fail = (code: string) => Object.assign(new Error(code), { code });

/* The previews use fake handlers, so nothing here talks to a real Firebase project. */

export function AuthCardDemo() {
  const [who, setWho] = React.useState<string | null>(null);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <AuthCard
        brand={<Brand />}
        handlers={{
          async signIn(email, password) {
            await wait(700);
            if (password !== "forgestack") throw fail("auth/invalid-credential");
            setWho(email);
          },
          async signUp(email, password) {
            await wait(800);
            if (password.length < 6) throw fail("auth/weak-password");
            setWho(email);
          },
          async google() {
            await wait(600);
            setWho("you@gmail.com");
          },
          async resetPassword() {
            await wait(600);
          },
        }}
      />
      <p className="text-center text-xs text-muted-foreground">
        {who ? `Signed in as ${who} (demo).` : "Demo: any email works with the password forgestack."}
      </p>
    </div>
  );
}

const DEMO_USER = { uid: "demo", displayName: "Ada Lovelace", email: "ada@forgestack.dev", photoURL: null } as unknown as User;

export function AuthGateDemo() {
  const [state, setState] = React.useState<"out" | "checking" | "in">("out");
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div role="radiogroup" aria-label="Session" className="grid grid-cols-3 rounded-xl bg-muted p-1 text-sm">
        {(["out", "checking", "in"] as const).map((s) => (
          <button
            key={s}
            role="radio"
            aria-checked={state === s}
            onClick={() => setState(s)}
            className={`h-8 rounded-lg font-medium transition ${state === s ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}
          >
            {s === "out" ? "Signed out" : s === "checking" ? "Checking" : "Signed in"}
          </button>
        ))}
      </div>
      <div className="min-h-40 rounded-2xl border border-border bg-card p-5">
        <AuthGateView
          user={state === "in" ? DEMO_USER : null}
          checking={state === "checking"}
          fallback={
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <span className="grid size-10 place-items-center rounded-xl bg-muted text-muted-foreground">
                <Lock className="size-4" />
              </span>
              <p className="text-sm text-muted-foreground">Sign in to see your projects.</p>
              <FireButton size="sm" onClick={() => setState("in")}>
                Sign in
              </FireButton>
            </div>
          }
        >
          {(user) => (
            <div>
              <p className="text-sm text-muted-foreground">Welcome back,</p>
              <p className="text-xl font-semibold tracking-tight text-foreground">{user.displayName}</p>
              <p className="mt-3 text-sm text-muted-foreground">This part only renders for signed-in users.</p>
            </div>
          )}
        </AuthGateView>
      </div>
    </div>
  );
}

export function UploadDropzoneDemo() {
  return (
    <UploadDropzone
      className="max-w-md"
      maxSizeMB={4}
      hint="Demo: images up to 4 MB, nothing leaves your browser"
      upload={async (file, _path, onProgress) => {
        // Acts like the template's /api/upload, which only takes images.
        if (!file.type.startsWith("image/")) {
          await wait(400);
          throw new Error("Upload a JPEG, PNG, WebP, GIF or AVIF image.");
        }
        for (let p = 0; p <= 100; p += 4 + Math.random() * 14) {
          onProgress(Math.min(p, 100));
          await wait(90);
        }
        onProgress(100);
        return "https://example.com/file";
      }}
    />
  );
}

export function WaitlistFormDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-2 text-center">
      <p className="text-2xl font-bold tracking-tight text-foreground">Get early access</p>
      <p className="mb-4 text-sm text-muted-foreground">25 beta seats. First come, first served.</p>
      <WaitlistForm onJoin={() => wait(900)} note="Demo: nothing is saved. No spam, ever." />
    </div>
  );
}

type Order = { customer: string; amount: string; status: "live" | "building" | "queued" };
const ORDERS: Order[] = [
  { customer: "Priya S.", amount: "₹999", status: "live" },
  { customer: "Marco R.", amount: "$15", status: "live" },
  { customer: "Aiko T.", amount: "$7", status: "building" },
  { customer: "Dev K.", amount: "₹1,499", status: "queued" },
  { customer: "Lena W.", amount: "$22", status: "live" },
];

const fakeOrders: SubscribeFn<Order> = (onData) => {
  let n = 0;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const tick = () => {
    n = (n % ORDERS.length) + 1;
    onData(ORDERS.slice(0, n).map((o, i) => ({ ...o, id: String(i) })).reverse());
    timers.push(setTimeout(tick, n === ORDERS.length ? 4000 : 1600));
  };
  timers.push(setTimeout(tick, 1200));
  return () => timers.forEach(clearTimeout);
};

export function LiveListDemo() {
  return (
    <div className="w-full max-w-md">
      <p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
        <StatusPill status="live" label="Listening" /> orders arrive every few seconds (demo)
      </p>
      <LiveList<Order>
        subscribe={fakeOrders}
        renderItem={(o) => (
          <div className="flex items-center gap-3 px-4 py-3 text-sm">
            <span className="grid size-8 place-items-center rounded-full bg-muted text-xs font-semibold text-foreground">
              {o.customer[0]}
            </span>
            <span className="min-w-0 flex-1 truncate text-foreground">{o.customer}</span>
            <span className="font-medium tabular-nums text-foreground">{o.amount}</span>
            <StatusPill status={o.status} label={o.status === "live" ? "Paid" : o.status === "building" ? "Pending" : "New"} />
          </div>
        )}
      />
    </div>
  );
}

export function UserMenuDemo() {
  return (
    <div className="flex h-72 w-full max-w-md items-start justify-end rounded-2xl border border-border bg-background p-3">
      <UserMenu
        user={{ displayName: "Ada Lovelace", email: "ada@forgestack.dev" }}
        items={[
          { label: "Profile", icon: <UserRound /> },
          { label: "Billing", icon: <CreditCard /> },
          { label: "Settings", icon: <Settings /> },
        ]}
        onSignOut={() => wait(700)}
      />
    </div>
  );
}

export function PricingTableDemo() {
  return (
    <PricingTable
      className="max-w-4xl"
      yearlyNote="2 months free"
      plans={[
        { name: "Hobby", description: "For side projects and trying things out.", monthly: 0, yearly: 0, features: ["1 project", "Email sign-in", "Community help"], cta: "Start free" },
        {
          name: "Pro",
          description: "For a product with real users.",
          monthly: 12,
          yearly: 10,
          features: ["Unlimited projects", "Google sign-in", "10 GB storage", "Email support"],
          cta: "Go Pro",
          featured: true,
        },
        { name: "Team", description: "For teams that need a contract.", monthly: null, features: ["Everything in Pro", "Roles and audit log", "Priority support"], cta: "Talk to us" },
      ]}
    />
  );
}

export function DashboardShellDemo() {
  return (
    <div className="h-[34rem] w-full overflow-hidden rounded-2xl border border-border [transform:translateZ(0)] [&_aside.sticky]:h-[34rem]">
      <DashboardShell
        className="h-full overflow-auto"
        brand={<Brand />}
        active="#overview"
        title="Overview"
        nav={[
          { label: "Overview", href: "#overview", icon: <LayoutDashboard /> },
          { label: "Projects", href: "#projects", icon: <FolderOpen />, badge: 4 },
          { label: "Customers", href: "#customers", icon: <Users /> },
          { label: "Inbox", href: "#inbox", icon: <Inbox />, badge: "New" },
          { label: "Settings", href: "#settings", icon: <Settings /> },
        ]}
        actions={<UserMenu user={{ displayName: "Ada Lovelace", email: "ada@forgestack.dev" }} showName={false} onSignOut={() => wait(500)} />}
        footer={
          <div className="rounded-xl border border-border bg-background p-3 text-xs">
            <p className="font-medium text-foreground">Storage</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-[62%] rounded-full bg-linear-to-r from-flame via-ember to-gold" />
            </div>
            <p className="mt-1.5 text-muted-foreground">6.2 of 10 GB</p>
          </div>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <StatCard label="Revenue" value="$4,120" delta={8.2} trend={[3, 4, 3.5, 5, 4.8, 6, 6.4]} />
          <StatCard label="Active users" value="912" delta={3.4} trend={[8, 9, 8.5, 9.4, 10, 9.8, 11]} />
        </div>
        <div className="mt-4 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
          Your page goes here. On a phone, the sidebar becomes a menu behind the button at the top left.
        </div>
      </DashboardShell>
    </div>
  );
}

/* Tiny in-memory feeds, so the previews update without a Firebase project. */
function fakeList<T>(initial: T[]) {
  let data = initial;
  const listeners = new Set<(d: T[]) => void>();
  return {
    subscribe: (onData: (d: T[]) => void) => {
      listeners.add(onData);
      onData(data);
      return () => { listeners.delete(onData); };
    },
    get: () => data,
    set: (next: T[]) => { data = next; listeners.forEach((l) => l(data)); },
  };
}

function fakeValue<T>(initial: T | null) {
  let data = initial;
  const listeners = new Set<(d: T | null) => void>();
  return {
    subscribe: (onData: (d: T | null) => void) => {
      listeners.add(onData);
      onData(data);
      return () => { listeners.delete(onData); };
    },
    get: () => data,
    set: (next: T | null) => { data = next; listeners.forEach((l) => l(data)); },
  };
}

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);

export function CommentsDemo() {
  const feed = React.useMemo(() => fakeList<Comment>([
    { id: "1", uid: "p", author: "Priya S.", text: "This is exactly what I needed for my side project.", createdAt: ago(18) },
    { id: "2", uid: "m", author: "Marco R.", text: "The live updates are a nice touch 🔥", createdAt: ago(4) },
  ]), []);
  return (
    <Comments
      user={DEMO_USER}
      subscribe={feed.subscribe}
      onSend={(text) => feed.set([...feed.get(), { id: String(Date.now()), uid: "demo", author: "Ada Lovelace", text, createdAt: new Date() }])}
    />
  );
}

export function ProfileCardDemo() {
  const [name, setName] = React.useState("Ada Lovelace");
  return (
    <ProfileCard
      user={{ ...DEMO_USER, displayName: name }}
      onSave={async ({ displayName }) => { await wait(600); setName(displayName); }}
      upload={async () => { await wait(500); return ""; }}
    />
  );
}

export function PollCardDemo() {
  const [poll, setPoll] = React.useState<PollState>({
    question: "What should we build next?",
    options: [{ id: "a", label: "More Firebase blocks" }, { id: "b", label: "Better docs" }, { id: "c", label: "A mobile app" }],
    votes: { p: "a", m: "b", k: "a", demo: "b" },
  });
  return <PollCard user={DEMO_USER} poll={poll} onVote={(id) => setPoll({ ...poll, votes: { ...poll.votes, demo: id } })} />;
}

export function NotificationBellDemo() {
  const feed = React.useMemo(() => fakeList<Notice>([
    { id: "1", title: "Deploy finished", body: "main is live in production", kind: "success", read: false, createdAt: ago(2) },
    { id: "2", title: "New sign-up", body: "kai@example.com joined", kind: "info", read: false, createdAt: ago(35) },
    { id: "3", title: "Storage is at 62%", body: "6.2 GB of 10 GB", kind: "warning", read: true, createdAt: ago(240) },
  ]), []);
  return (
    <div className="flex h-72 w-full max-w-md items-start justify-end rounded-2xl border border-border bg-background p-3">
      <NotificationBell
        user={DEMO_USER}
        subscribe={feed.subscribe}
        onRead={(id) => feed.set(feed.get().map((n) => (n.id === id ? { ...n, read: true } : n)))}
        onReadAll={() => feed.set(feed.get().map((n) => ({ ...n, read: true })))}
      />
    </div>
  );
}

export function PresenceAvatarsDemo() {
  const feed = React.useMemo(() => fakeValue<Record<string, PresenceUser>>({
    p: { uid: "p", displayName: "Priya S.", online: true },
    m: { uid: "m", displayName: "Marco R.", online: true },
    k: { uid: "k", displayName: "Kai T.", online: true },
    a: { uid: "a", displayName: "Aiko", online: true },
    d: { uid: "d", displayName: "Dev", online: true },
    z: { uid: "z", displayName: "Zoe", online: false },
  }), []);
  return <PresenceAvatars user={DEMO_USER} subscribe={feed.subscribe} max={4} />;
}

export function ReactionBarDemo() {
  const [value, setValue] = React.useState<ReactionState>({ reactions: { p: "fire", m: "love", k: "fire", a: "like" } });
  return (
    <ReactionBar
      user={DEMO_USER}
      value={value}
      onReact={(id) => {
        const votes = { ...value.reactions };
        if (votes.demo === id) delete votes.demo;
        else votes.demo = id;
        setValue({ reactions: votes });
      }}
    />
  );
}

export function ActivityFeedDemo() {
  const feed = React.useMemo(() => fakeList<Activity>([
    { id: "1", actor: "Priya", action: "deployed", target: "main", kind: "fire", createdAt: ago(2) },
    { id: "2", actor: "Marco", action: "commented on", target: "Roadmap", kind: "comment", createdAt: ago(14) },
    { id: "3", actor: "Kai", action: "joined the team", kind: "join", createdAt: ago(90) },
    { id: "4", actor: "Aiko", action: "updated", target: "Pricing", kind: "update", createdAt: ago(320) },
  ]), []);
  return <ActivityFeed subscribe={feed.subscribe} />;
}

export function ReviewCardDemo() {
  const feed = React.useMemo(() => fakeList<Review>([
    { id: "1", uid: "p", author: "Priya S.", rating: 5, text: "Shipped our MVP in a weekend.", createdAt: ago(30) },
    { id: "2", uid: "m", author: "Marco R.", rating: 4, text: "Great starter, rules need a read-through.", createdAt: ago(150) },
  ]), []);
  return (
    <ReviewCard
      user={DEMO_USER}
      subscribe={feed.subscribe}
      onSubmit={(rating, text) => feed.set([
        { id: String(Date.now()), uid: "demo", author: "Ada Lovelace", rating, text, createdAt: new Date() },
        ...feed.get(),
      ])}
    />
  );
}

function Brand() {
  return (
    <span className="flex items-center gap-2 text-[15px] font-bold tracking-tight text-foreground">
      <span className="grid size-6 place-items-center rounded-md bg-linear-135 from-flame via-ember to-gold text-[11px] font-black text-white">
        F
      </span>
      ForgeStack
    </span>
  );
}
