import * as React from "react";
import { cn } from "@/lib/utils";

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: React.ReactNode;
  /** Change against the last period, in percent. Positive is shown as good unless `invert` is set. */
  delta?: number;
  /** What the delta compares with, like "vs last week". */
  deltaLabel?: string;
  /** Set when going down is good, like churn or errors. */
  invert?: boolean;
  /** A few numbers for the sparkline, oldest first. */
  trend?: number[];
}

function sparkPath(values: number[], w: number, h: number) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = w / (values.length - 1);
  return values
    .map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)},${(h - 2 - ((v - min) / span) * (h - 4)).toFixed(1)}`)
    .join(" ");
}

export function StatCard({ label, value, delta, deltaLabel, invert = false, trend, className, ...props }: StatCardProps) {
  const id = React.useId().replace(/:/g, "");
  const good = delta === undefined ? true : invert ? delta <= 0 : delta >= 0;
  const W = 120;
  const H = 36;
  const line = trend && trend.length > 1 ? sparkPath(trend, W, H) : null;

  return (
    <div
      data-slot="stat-card"
      className={cn("relative overflow-hidden rounded-2xl border border-border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="mt-2 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
          {delta !== undefined && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium tabular-nums",
                  good ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-flame/10 text-flame dark:text-[#ff7a84]",
                )}
              >
                <svg viewBox="0 0 10 10" className={cn("size-2.5", delta < 0 && "rotate-180")} aria-hidden>
                  <path d="M5 1.5 9 7H1z" fill="currentColor" />
                </svg>
                {Math.abs(delta).toFixed(Math.abs(delta) < 10 ? 1 : 0)}%
              </span>
              {deltaLabel && <span className="text-muted-foreground">{deltaLabel}</span>}
            </p>
          )}
        </div>
        {line && (
          <svg viewBox={`0 0 ${W} ${H}`} className="h-9 w-28 shrink-0 overflow-visible" aria-hidden>
            <defs>
              <linearGradient id={`s${id}`} x1="0" x2="1">
                <stop offset="0" stopColor="var(--color-flame)" />
                <stop offset="0.5" stopColor="var(--color-ember)" />
                <stop offset="1" stopColor="var(--color-gold)" />
              </linearGradient>
              <linearGradient id={`f${id}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="var(--color-ember)" stopOpacity="0.22" />
                <stop offset="1" stopColor="var(--color-ember)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${line} L${W},${H} L0,${H} Z`} fill={`url(#f${id})`} />
            <path d={line} fill="none" stroke={`url(#s${id})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </div>
  );
}
