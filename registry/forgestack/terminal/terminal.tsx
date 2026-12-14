"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type TerminalLine =
  | { type: "command"; text: string }
  | { type: "output"; text: string; tone?: "default" | "muted" | "success" | "warn" | "error" | "fire" }
  | { type: "prompt"; text: string; answer: string };

const TONES = {
  default: "text-white/80",
  muted: "text-white/40",
  success: "text-[#86e08f]",
  warn: "text-[#f2d45c]",
  error: "text-[#ff6b6b]",
  fire: "bg-linear-100 from-flame via-ember to-gold bg-clip-text text-transparent font-semibold",
};

export interface TerminalProps {
  lines: TerminalLine[];
  /** Shown in the title bar, like `~/code`. */
  title?: string;
  /** Milliseconds per typed character. */
  typingSpeed?: number;
  /** Pause between output lines, in ms. */
  lineDelay?: number;
  /** Start when the terminal scrolls into view (default) or straight away. */
  start?: "in-view" | "mount";
  className?: string;
}

/** A terminal that types its commands and prints the output line by line. */
export function Terminal({
  lines,
  title = "~",
  typingSpeed = 38,
  lineDelay = 120,
  start = "in-view",
  className,
}: TerminalProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [run, setRun] = React.useState(0);
  const [visible, setVisible] = React.useState(start === "mount");
  const [shown, setShown] = React.useState(0); // lines fully shown
  const [typed, setTyped] = React.useState(0); // characters typed on the current command

  React.useEffect(() => {
    if (start === "mount" || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [start]);

  // Restart only when the content changes, not on every new array from the parent.
  const sig = JSON.stringify(lines);

  React.useEffect(() => {
    if (!visible) return;
    const script = JSON.parse(sig) as TerminalLine[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number) => new Promise<void>((r) => timers.push(setTimeout(r, ms)));
    (async () => {
      if (reduce) {
        await wait(0);
        if (!cancelled) setShown(script.length);
        return;
      }
      setShown(0);
      setTyped(0);
      for (let i = 0; i < script.length; i++) {
        const line = script[i];
        if (line.type === "command") {
          for (let c = 1; c <= line.text.length; c++) {
            await wait(typingSpeed);
            if (cancelled) return;
            setTyped(c);
          }
          await wait(280);
        } else {
          await wait(line.type === "prompt" ? lineDelay * 2.5 : lineDelay);
        }
        if (cancelled) return;
        setTyped(0);
        setShown(i + 1);
      }
    })();
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [visible, run, sig, typingSpeed, lineDelay]);

  const current = lines[shown];
  const done = shown >= lines.length;

  return (
    <div
      ref={ref}
      data-slot="terminal"
      className={cn(
        "min-w-0 overflow-hidden rounded-2xl bg-[#121010] text-[#f5f1ea] shadow-[0_32px_64px_-32px_rgb(20_10_0/0.6)] ring-1 ring-black/20 dark:ring-white/10",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
        <span className="ml-2 min-w-0 truncate font-mono text-xs text-white/45">{title}</span>
        <button
          type="button"
          onClick={() => {
            setVisible(true);
            setRun((r) => r + 1);
          }}
          className="ml-auto rounded-md px-2 py-1 text-xs text-white/55 transition hover:bg-white/10 hover:text-white"
        >
          Replay
        </button>
      </div>
      <div className="px-4 py-4 font-mono text-[12.5px] leading-[1.7] sm:px-5 sm:text-[13px]" aria-live="off">
        {lines.slice(0, shown).map((line, i) => (
          <Row key={i} line={line} />
        ))}
        {current?.type === "command" && (
          <div className="text-white">
            <span className="text-ember">$ </span>
            {current.text.slice(0, typed)}
            <Cursor />
          </div>
        )}
        {done && (
          <div>
            <span className="text-ember">$ </span>
            <Cursor />
          </div>
        )}
        {/* The full text for screen readers, without the animation. */}
        <div className="sr-only">{lines.map((l) => ("answer" in l ? `${l.text} ${l.answer}` : l.text)).join("\n")}</div>
      </div>
    </div>
  );
}

function Row({ line }: { line: TerminalLine }) {
  if (line.type === "command")
    return (
      <div className="text-white" aria-hidden>
        <span className="text-ember">$ </span>
        {line.text}
      </div>
    );
  if (line.type === "prompt")
    return (
      <div className="[overflow-wrap:anywhere]" aria-hidden>
        <span className="font-bold text-[#86e08f]">? </span>
        <span className="font-semibold text-white">{line.text} </span>
        <span className="text-[#67e0e8]">{line.answer}</span>
      </div>
    );
  return (
    <div className={cn("min-h-[1.7em] whitespace-pre-wrap [overflow-wrap:anywhere]", TONES[line.tone ?? "default"])} aria-hidden>
      {line.text}
    </div>
  );
}

function Cursor() {
  return <span className="ml-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] animate-pulse bg-[#f5f1ea]" />;
}
