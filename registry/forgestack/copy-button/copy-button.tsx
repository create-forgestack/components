"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CopyButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** The text that goes on the clipboard. */
  value: string;
  /** Show "Copy" / "Copied" next to the icon. */
  showLabel?: boolean;
  onCopied?: (value: string) => void;
}

export function CopyButton({ value, showLabel = false, onCopied, className, ...props }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Older browsers or blocked clipboard: fall back to a hidden textarea.
      const el = document.createElement("textarea");
      el.value = value;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    onCopied?.(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button
      type="button"
      data-slot="copy-button"
      onClick={copy}
      aria-label={copied ? "Copied" : "Copy to clipboard"}
      className={cn(
        "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
        !showLabel && "w-8 px-0",
        className,
      )}
      {...props}
    >
      <span className="relative size-3.5">
        <Copy className={cn("absolute inset-0 size-3.5 transition", copied && "scale-50 opacity-0")} aria-hidden />
        <Check className={cn("absolute inset-0 size-3.5 text-ember transition", !copied && "scale-50 opacity-0")} aria-hidden />
      </span>
      {showLabel && <span>{copied ? "Copied" : "Copy"}</span>}
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
