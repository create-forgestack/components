import * as React from "react";
import { cn } from "@/lib/utils";

export interface GridPaperProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Size of one square, in pixels. */
  cell?: number;
  /** Where the grid fades out. */
  fade?: "bottom" | "top" | "center" | "none";
}

const MASKS = {
  bottom: "linear-gradient(to bottom, black 50%, transparent)",
  top: "linear-gradient(to top, black 50%, transparent)",
  center: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
  none: "none",
};

/**
 * Faint graph-paper lines for the back of a hero or a section.
 * Put it inside a `relative` parent; it fills it and ignores the pointer.
 * The line color follows the text color, so set it with a class like `text-foreground/5`.
 */
export function GridPaper({ cell = 48, fade = "bottom", className, style, ...props }: GridPaperProps) {
  return (
    <div
      aria-hidden
      data-slot="grid-paper"
      className={cn("pointer-events-none absolute inset-0 text-foreground/[0.06]", className)}
      style={{
        backgroundImage:
          "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
        backgroundSize: `${cell}px ${cell}px`,
        maskImage: MASKS[fade],
        WebkitMaskImage: MASKS[fade],
        ...style,
      }}
      {...props}
    />
  );
}
