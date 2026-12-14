"use client";

import * as React from "react";
import { Demo } from "./demo";

export function Bench({
  name,
  number,
  codeHtml,
  file,
  tall = false,
}: {
  name: string;
  number: string;
  codeHtml: string;
  file: string;
  tall?: boolean;
}) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview");
  const [dark, setDark] = React.useState(false);
  const [run, setRun] = React.useState(0);

  // Menus open in a portal on <body>; this lets them pick up the dark preview colors.
  React.useEffect(() => {
    if (!dark || tab !== "preview") return;
    document.body.dataset.previewDark = "";
    return () => {
      delete document.body.dataset.previewDark;
    };
  }, [dark, tab]);

  const tabBtn = (t: "preview" | "code", label: string) => (
    <button
      role="tab"
      aria-selected={tab === t}
      onClick={() => setTab(t)}
      className={`h-8 rounded-lg px-3 text-sm font-medium transition ${
        tab === t ? "bg-ink text-paper" : "text-[#6f6a63] hover:bg-black/5 hover:text-ink"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-w-0 overflow-hidden rounded-3xl border border-line bg-white shadow-[0_30px_60px_-40px_rgb(20_10_0/0.35)]">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        <div role="tablist" aria-label="View" className="flex gap-1">
          {tabBtn("preview", "Preview")}
          {tabBtn("code", "Code")}
        </div>
        <span className="ml-auto hidden font-mono text-[11px] uppercase tracking-wider text-[#a39b90] sm:block">
          {number} · {name}
        </span>
        {tab === "preview" && (
          <div className="flex items-center gap-1 max-sm:ml-auto">
            <button
              onClick={() => setRun((r) => r + 1)}
              className="h-8 rounded-lg px-2.5 text-sm text-[#6f6a63] transition hover:bg-black/5 hover:text-ink"
              title="Reset the preview"
            >
              Reset
            </button>
            <button
              role="switch"
              aria-checked={dark}
              onClick={() => setDark((d) => !d)}
              className="flex h-8 items-center gap-2 rounded-lg px-2.5 text-sm text-[#6f6a63] transition hover:bg-black/5 hover:text-ink"
            >
              <span className={`relative h-4 w-7 rounded-full transition ${dark ? "bg-ink" : "bg-line"}`}>
                <span className={`absolute top-0.5 size-3 rounded-full bg-white shadow transition-all ${dark ? "left-3.5" : "left-0.5"}`} />
              </span>
              Dark
            </button>
          </div>
        )}
      </div>

      {tab === "preview" ? (
        <div className={dark ? "dark" : ""}>
          <div
            className={`relative isolate flex min-w-0 items-center justify-center overflow-x-clip bg-background px-4 py-10 text-foreground transition-colors sm:px-8 ${
              tall ? "min-h-[36rem]" : "min-h-[26rem]"
            }`}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 text-foreground/[0.05]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
                backgroundSize: "32px 32px",
                maskImage: "radial-gradient(ellipse at center, black 40%, transparent 85%)",
              }}
            />
            <div key={run} className="flex w-full min-w-0 justify-center">
              <Demo name={name} />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#101010] text-white">
          <div className="flex h-10 items-center gap-2 border-b border-white/10 px-5 font-mono text-xs text-white/60">
            <span className="size-1.5 rounded-full bg-linear-100 from-flame to-gold" />
            {file}
          </div>
          <div className="shiki-wrap max-h-[36rem] overflow-auto" dangerouslySetInnerHTML={{ __html: codeHtml }} />
        </div>
      )}
    </div>
  );
}
