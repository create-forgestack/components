"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Plan {
  name: string;
  description: string;
  /** Price per month. Use 0 for free, or null for "Talk to us". */
  monthly: number | null;
  /** Price per month when paid yearly. Leave out to use `monthly`. */
  yearly?: number | null;
  features: string[];
  cta: string;
  /** Link for the button. Or use `onSelect`. */
  href?: string;
  featured?: boolean;
}

export interface PricingTableProps {
  plans: Plan[];
  /** Currency sign, like "$" or "₹". */
  currency?: string;
  /** Badge on the yearly switch, like "2 months free". */
  yearlyNote?: string;
  onSelect?: (plan: Plan, billing: "monthly" | "yearly") => void;
  className?: string;
}

export function PricingTable({ plans, currency = "$", yearlyNote = "Save 20%", onSelect, className }: PricingTableProps) {
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("monthly");
  const hasYearly = plans.some((p) => p.yearly !== undefined);

  return (
    <div data-slot="pricing-table" className={cn("w-full", className)}>
      {hasYearly && (
        <div className="mb-8 flex justify-center">
          <div role="radiogroup" aria-label="Billing period" className="inline-flex items-center rounded-full border border-border bg-muted p-1 text-sm">
            {(["monthly", "yearly"] as const).map((b) => (
              <button
                key={b}
                type="button"
                role="radio"
                aria-checked={billing === b}
                onClick={() => setBilling(b)}
                className={cn(
                  "inline-flex h-8 items-center gap-2 rounded-full px-4 font-medium capitalize transition",
                  billing === b ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {b}
                {b === "yearly" && yearlyNote && (
                  <span className="rounded-full bg-linear-100 from-flame to-gold px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    {yearlyNote}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
        {plans.map((plan) => {
          const price = billing === "yearly" && plan.yearly !== undefined ? plan.yearly : plan.monthly;
          const button = cn(
            "mt-8 inline-flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold transition active:translate-y-px",
            plan.featured
              ? "bg-linear-100 from-flame via-ember to-gold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.28)] hover:brightness-110"
              : "border border-border bg-background text-foreground hover:bg-muted",
          );
          const card = (
            <div
              className={cn(
                "flex h-full flex-col rounded-[calc(1.5rem-1.5px)] bg-card p-6 text-card-foreground",
                !plan.featured && "border border-border",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold">{plan.name}</h3>
                {plan.featured && (
                  <span className="rounded-full bg-linear-100 from-flame via-ember to-gold bg-clip-text text-xs font-semibold uppercase tracking-wider text-transparent">
                    Most picked
                  </span>
                )}
              </div>
              <p className="mt-1.5 min-h-10 text-sm text-muted-foreground">{plan.description}</p>
              <p className="mt-6 flex items-baseline gap-1">
                {price === null ? (
                  <span className="text-3xl font-semibold tracking-tight">Let&apos;s talk</span>
                ) : (
                  <>
                    <span className="text-4xl font-semibold tracking-tight tabular-nums">
                      {price === 0 ? "Free" : `${currency}${price}`}
                    </span>
                    {price !== 0 && <span className="text-sm text-muted-foreground">/ month</span>}
                  </>
                )}
              </p>
              <p className="mt-1 h-4 text-xs text-muted-foreground">
                {billing === "yearly" && price ? "billed yearly" : ""}
              </p>
              <ul className="mt-6 grid gap-2.5 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Check className={cn("mt-0.5 size-4 shrink-0", plan.featured ? "text-ember" : "text-muted-foreground")} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto">
                {plan.href ? (
                  <a href={plan.href} className={button}>
                    {plan.cta}
                  </a>
                ) : (
                  <button type="button" className={button} onClick={() => onSelect?.(plan, billing)}>
                    {plan.cta}
                  </button>
                )}
              </div>
            </div>
          );
          return plan.featured ? (
            <div
              key={plan.name}
              className="rounded-3xl bg-linear-160 from-flame via-ember to-gold p-[1.5px] shadow-[0_30px_60px_-30px_var(--color-ember)]"
            >
              {card}
            </div>
          ) : (
            <div key={plan.name} className="rounded-3xl">
              {card}
            </div>
          );
        })}
      </div>
    </div>
  );
}
