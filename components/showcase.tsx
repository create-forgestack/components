"use client";

import { Demo } from "./demo";
import { StatusPill } from "@/registry/forgestack/status-pill/status-pill";
import { StatCard } from "@/registry/forgestack/stat-card/stat-card";
import { KeyCombo } from "@/registry/forgestack/keycap/keycap";
import { WaitlistForm } from "@/registry/forgestack/waitlist-form/waitlist-form";
import { UserMenu } from "@/registry/forgestack/user-menu/user-menu";

/** Real parts laid out on the bench for the hero. */
export function Showcase() {
  return (
    <div className="relative mx-auto h-[30rem] w-full max-w-[34rem] text-foreground">
      <div className="absolute left-0 top-2 w-[19rem] -rotate-2 transition hover:rotate-0">
        <StatCard
          className="shadow-[0_24px_50px_-30px_rgb(0_0_0/0.4)]"
          label="Sign-ups this week"
          value="1,284"
          delta={18.2}
          deltaLabel="vs last week"
          trend={[18, 22, 20, 27, 31, 30, 38, 44]}
        />
      </div>
      <div className="absolute right-0 top-0 grid gap-2 rounded-2xl border border-border bg-card p-3 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.4)] rotate-[2.5deg] transition hover:rotate-0">
        <StatusPill status="live" label="Production" />
        <StatusPill status="building" label="Preview" />
        <StatusPill status="failed" label="Payment" />
      </div>
      <div className="absolute left-6 right-2 top-[10.5rem] rotate-[0.6deg] rounded-3xl border border-border bg-card p-5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)] transition hover:rotate-0">
        <p className="text-lg font-bold tracking-tight">Get early access</p>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">Try it: the form is a live part.</p>
        <WaitlistForm onJoin={() => new Promise((r) => setTimeout(r, 800))} note="Demo only. Nothing is saved." />
      </div>
      <div className="absolute bottom-3 left-0 -rotate-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground shadow-[0_24px_50px_-30px_rgb(0_0_0/0.4)] transition hover:rotate-0">
        Search parts <KeyCombo keys={["⌘", "K"]} className="ml-2" />
      </div>
      <div className="absolute bottom-0 right-4 w-44 rotate-[4deg] overflow-hidden rounded-2xl bg-[#121010] p-3 font-mono text-[11px] leading-relaxed text-white/70 shadow-[0_24px_50px_-24px_rgb(0_0_0/0.6)] transition hover:rotate-0">
        <span className="text-ember">$</span> shadcn add
        <br />
        <span className="text-[#86e08f]">✔</span> auth-card.tsx
        <br />
        <span className="text-[#86e08f]">✔</span> live-list.tsx
      </div>
    </div>
  );
}

const SCALE: Record<string, string> = {
  "dashboard-shell": "scale-[0.42] w-[238%]",
  "pricing-table": "scale-[0.5] w-[200%]",
  "auth-card": "scale-[0.7] w-[143%]",
  "stat-card": "scale-[0.62] w-[160%]",
  "code-block": "scale-[0.72] w-[139%]",
  terminal: "scale-[0.72] w-[139%]",
  "upload-dropzone": "scale-[0.8] w-[125%]",
  "live-list": "scale-[0.75] w-[133%]",
  "auth-gate": "scale-[0.75] w-[133%]",
  "empty-state": "scale-[0.72] w-[139%]",
  "waitlist-form": "scale-[0.8] w-[125%]",
  keycap: "scale-[0.8] w-[125%]",
  "grid-paper": "scale-[0.8] w-[125%]",
};

/** Tall parts show their top, like a page above the fold. */
const TOP = new Set(["auth-card", "pricing-table", "dashboard-shell", "code-block"]);

/** A small, non-interactive render of a part for the catalog cards. */
export function Thumb({ name }: { name: string }) {
  if (name === "user-menu")
    return (
      <div inert className="pointer-events-none flex h-full justify-center pt-4">
        <UserMenu
          open
          user={{ displayName: "Ada Lovelace", email: "ada@forgestack.dev" }}
          items={[{ label: "Profile" }, { label: "Billing" }]}
          onSignOut={() => {}}
        />
      </div>
    );
  const top = TOP.has(name);
  return (
    <div
      inert
      className={`pointer-events-none flex h-full justify-center overflow-hidden ${top ? "items-start pt-6" : "items-center"}`}
    >
      <div className={`flex shrink-0 justify-center ${top ? "origin-top" : "origin-center"} ${SCALE[name] ?? "w-full"}`}>
        <Demo name={name} />
      </div>
    </div>
  );
}
