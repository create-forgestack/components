import * as React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Buttons or links, shown under the text. */
  action?: React.ReactNode;
}

/** What to show when a list, table or page has nothing in it yet. */
export function EmptyState({ icon, title, description, action, className, ...props }: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "relative isolate flex flex-col items-center overflow-hidden rounded-2xl border border-dashed border-border px-6 py-12 text-center",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 text-foreground/[0.05] [mask-image:radial-gradient(closest-side,black,transparent)]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      {icon && (
        <div className="relative mb-5 grid size-12 place-items-center rounded-2xl border border-border bg-background shadow-sm [&_svg]:size-5">
          <span
            aria-hidden
            className="absolute -inset-px -z-10 rounded-2xl bg-linear-100 from-flame via-ember to-gold opacity-40 blur-md"
          />
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold tracking-tight text-foreground">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>}
      {action && <div className="mt-6 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
}
