"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

type Token = { text: string; kind: "plain" | "comment" | "string" | "keyword" | "number" | "tag" | "fn" };

const KEYWORDS =
  /^(?:import|from|export|default|const|let|var|function|return|if|else|await|async|new|type|interface|extends|for|of|in|while|true|false|null|undefined|class|try|catch|throw)$/;

// A small highlighter for TS, JS, JSON and shell. No dependencies, good enough for snippets.
function tokenize(line: string): Token[] {
  const out: Token[] = [];
  const re =
    /(\/\/.*$|#(?!!).*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?[A-Za-z][\w.]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push({ text: line.slice(last, m.index), kind: "plain" });
    const [t, comment, str, tag, num, fn, word] = m;
    if (comment) out.push({ text: t, kind: "comment" });
    else if (str) out.push({ text: t, kind: "string" });
    else if (tag) out.push({ text: t, kind: "tag" });
    else if (num) out.push({ text: t, kind: "number" });
    else if (fn) out.push({ text: t, kind: KEYWORDS.test(t) ? "keyword" : "fn" });
    else if (word) out.push({ text: t, kind: KEYWORDS.test(t) ? "keyword" : "plain" });
    last = m.index + t.length;
  }
  if (last < line.length) out.push({ text: line.slice(last), kind: "plain" });
  return out;
}

const COLORS: Record<Token["kind"], string> = {
  plain: "",
  comment: "text-white/35 italic",
  string: "text-[#9be7a8]",
  keyword: "text-[#ff8a4c]",
  number: "text-[#f5c451]",
  tag: "text-[#ff6b6b]",
  fn: "text-[#ffd27a]",
};

export interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  code: string;
  /** Shown in the header, like `app/page.tsx`. */
  filename?: string;
  /** Label at the right of the header, like `tsx`. */
  language?: string;
  lineNumbers?: boolean;
  /** 1-based line numbers to mark, like [3, 4]. */
  highlight?: number[];
  /** Turn the colors off, for plain text. */
  plain?: boolean;
}

export function CodeBlock({
  code,
  filename,
  language,
  lineNumbers = false,
  highlight = [],
  plain = false,
  className,
  ...props
}: CodeBlockProps) {
  const lines = React.useMemo(() => code.replace(/\n$/, "").split("\n"), [code]);
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div
      data-slot="code-block"
      className={cn(
        "group relative min-w-0 overflow-hidden rounded-2xl bg-[#141110] text-[13px] text-[#f5f1ea] ring-1 ring-black/10 dark:ring-white/10",
        className,
      )}
      {...props}
    >
      {(filename || language) && (
        <div className="flex h-10 items-center gap-2 border-b border-white/10 pl-4 pr-12 text-xs">
          <span className="size-1.5 rounded-full bg-linear-100 from-flame to-gold" aria-hidden />
          <span className="truncate font-mono text-white/70">{filename}</span>
          {language && <span className="ml-auto font-mono uppercase tracking-wider text-white/35">{language}</span>}
        </div>
      )}
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy code"}
        className={cn(
          "absolute right-2 grid size-8 place-items-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-ember",
          filename || language ? "top-1" : "top-2",
        )}
      >
        {copied ? <Check className="size-3.5 text-gold" /> : <Copy className="size-3.5" />}
      </button>
      <pre className="overflow-x-auto py-4 font-mono leading-6">
        <code className="grid min-w-max">
          {lines.map((line, i) => {
            const marked = highlight.includes(i + 1);
            return (
              <span
                key={i}
                className={cn(
                  "flex pl-4 pr-12",
                  marked && "bg-linear-to-r from-ember/20 to-transparent shadow-[inset_2px_0_0_var(--color-ember)]",
                )}
              >
                {lineNumbers && (
                  <span aria-hidden className="mr-4 inline-block w-6 shrink-0 select-none text-right text-white/25">
                    {i + 1}
                  </span>
                )}
                <span>
                  {plain
                    ? line || " "
                    : tokenize(line).map((t, j) => (
                        <span key={j} className={COLORS[t.kind]}>
                          {t.text}
                        </span>
                      ))}
                  {!line && " "}
                </span>
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
