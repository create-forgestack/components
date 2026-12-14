import * as React from "react";
import { cn } from "@/lib/utils";

export interface KeycapProps extends React.HTMLAttributes<HTMLElement> {
  size?: "sm" | "md" | "lg";
}

/** A physical-looking key. Use it for shortcuts, or for a word you want to stand out in a headline. */
export function Keycap({ size = "md", className, ...props }: KeycapProps) {
  return (
    <kbd
      data-slot="keycap"
      className={cn(
        "inline-flex items-center justify-center rounded-[0.32em] border border-border bg-linear-to-b from-background to-muted font-sans font-medium text-foreground",
        "shadow-[inset_0_1px_0_rgb(255_255_255/0.6),inset_0_-0.12em_0_var(--color-border),0_0.12em_0.3em_-0.08em_rgb(0_0_0/0.25)]",
        size === "sm" && "min-w-6 px-1.5 py-0.5 text-xs",
        size === "md" && "min-w-8 px-2 py-1 text-sm",
        size === "lg" && "min-w-12 px-3 pb-1.5 pt-1 text-xl",
        className,
      )}
      {...props}
    />
  );
}

/** Several keys pressed together, like ⌘ K. */
export function KeyCombo({ keys, size = "sm", className }: { keys: string[]; size?: KeycapProps["size"]; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {keys.map((k) => (
        <Keycap key={k} size={size}>
          {k}
        </Keycap>
      ))}
    </span>
  );
}
