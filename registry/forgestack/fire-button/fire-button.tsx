import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "fire" | "ink" | "outline" | "ghost";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-[filter,background-color,opacity,transform] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ember focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

const variants: Record<Variant, string> = {
  fire: "bg-linear-100 from-flame via-ember to-gold text-white shadow-[0_12px_28px_-14px_var(--color-flame),inset_0_1px_0_rgb(255_255_255/0.28)] hover:brightness-110",
  ink: "bg-foreground text-background hover:opacity-90",
  outline: "border border-border bg-background text-foreground hover:bg-muted",
  ghost: "text-foreground hover:bg-muted",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "size-10",
};

/** Class names for a ForgeStack button, so links and other elements can share the look. */
export function fireButtonClasses({
  variant = "fire",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

export interface FireButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Shows a spinner, keeps the width and blocks clicks. */
  loading?: boolean;
}

export function FireButton({
  variant = "fire",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: FireButtonProps) {
  return (
    <button
      type={type}
      data-slot="fire-button"
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={fireButtonClasses({ variant, size, className })}
      {...props}
    >
      <span className={cn("inline-flex items-center gap-2", loading && "invisible")}>{children}</span>
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <svg viewBox="0 0 24 24" fill="none" className="animate-spin" aria-hidden>
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Loading</span>
        </span>
      )}
    </button>
  );
}
