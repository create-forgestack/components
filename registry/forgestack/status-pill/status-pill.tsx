import * as React from "react";
import { cn } from "@/lib/utils";

type Status = "live" | "building" | "queued" | "failed" | "idle";

const STYLES: Record<Status, { dot: string; ring: string; label: string; pulse: boolean }> = {
  live: { dot: "bg-emerald-500", ring: "border-emerald-500/25 bg-emerald-500/8 text-emerald-700 dark:text-emerald-300", label: "Live", pulse: true },
  building: { dot: "bg-ember", ring: "border-ember/30 bg-ember/8 text-[#b23d00] dark:text-[#ffb27a]", label: "Building", pulse: true },
  queued: { dot: "bg-gold", ring: "border-gold/40 bg-gold/10 text-[#8a5f00] dark:text-[#ffd76a]", label: "Queued", pulse: false },
  failed: { dot: "bg-flame", ring: "border-flame/30 bg-flame/8 text-flame dark:text-[#ff7a84]", label: "Failed", pulse: false },
  idle: { dot: "bg-muted-foreground/60", ring: "border-border bg-muted text-muted-foreground", label: "Idle", pulse: false },
};

export interface StatusPillProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: Status;
  /** Defaults to the status name. */
  label?: React.ReactNode;
}

/** A small rounded status label with a dot, for deploys, jobs, payments and the like. */
export function StatusPill({ status, label, className, ...props }: StatusPillProps) {
  const s = STYLES[status];
  return (
    <span
      data-slot="status-pill"
      data-status={status}
      className={cn("inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium", s.ring, className)}
      {...props}
    >
      <span className="relative flex size-1.5">
        {s.pulse && <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:animate-none", s.dot)} />}
        <span className={cn("relative size-1.5 rounded-full", s.dot)} />
      </span>
      {label ?? s.label}
    </span>
  );
}
