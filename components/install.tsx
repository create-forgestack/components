"use client";

import * as React from "react";
import { CopyButton } from "@/registry/forgestack/copy-button/copy-button";

const PMS = [
  { id: "npm", run: "npx shadcn@latest" },
  { id: "pnpm", run: "pnpm dlx shadcn@latest" },
  { id: "yarn", run: "yarn dlx shadcn@latest" },
  { id: "bun", run: "bunx --bun shadcn@latest" },
];

export function CommandBar({ command, big = false }: { command: string; big?: boolean }) {
  return (
    <div className="rounded-2xl bg-linear-100 from-flame via-ember to-gold p-[1.5px] shadow-[0_18px_40px_-20px_rgb(229_9_27/0.55)]">
      <div className="flex items-center gap-2 rounded-[calc(1rem-1.5px)] bg-soot py-1.5 pl-4 pr-1.5 text-[#f5f1ea]">
        <span aria-hidden className="select-none font-mono text-ember">$</span>
        <code className={`no-scrollbar min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono ${big ? "text-[13px] sm:text-base" : "text-[13px]"}`}>
          {command}
        </code>
        <CopyButton value={command} className="text-white/60 hover:bg-white/10 hover:text-white" />
      </div>
    </div>
  );
}

export function Install({ name, url, deps, target }: { name: string; url: string; deps: string[]; target: string }) {
  const [pm, setPm] = React.useState(0);
  const [mode, setMode] = React.useState<"url" | "namespace" | "manual">("url");
  const run = PMS[pm].run;
  const command = mode === "namespace" ? `${run} add @forgestack/${name}` : `${run} add ${url}`;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <div role="tablist" aria-label="How to install" className="flex gap-1 rounded-xl border border-line bg-white p-1">
          {(
            [
              ["url", "CLI"],
              ["namespace", "@forgestack"],
              ["manual", "Manual"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={`h-7 rounded-lg px-2.5 font-medium transition ${mode === id ? "bg-ink text-paper" : "text-[#6f6a63] hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {mode !== "manual" && (
          <div className="flex gap-1 text-[13px]" aria-label="Package manager">
            {PMS.map((p, i) => (
              <button
                key={p.id}
                aria-pressed={i === pm}
                onClick={() => setPm(i)}
                className={`rounded-md px-2 py-1 font-mono transition ${i === pm ? "bg-black/[0.07] text-ink" : "text-[#8a837a] hover:text-ink"}`}
              >
                {p.id}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === "manual" ? (
        <ol className="grid gap-2 rounded-2xl border border-line bg-white p-5 text-sm leading-relaxed text-[#4a453f]">
          <li>
            1. Copy the <b className="text-ink">Code</b> tab above into <code className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-[12.5px]">{target}</code>.
          </li>
          {deps.length > 0 && (
            <li>
              2. Install{" "}
              <code className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-[12.5px]">npm i {deps.join(" ")}</code> (only if your app doesn&apos;t have them yet).
            </li>
          )}
          <li>
            {deps.length > 0 ? 3 : 2}. Add the three fire colors to your CSS once:{" "}
            <code className="break-all rounded bg-black/5 px-1.5 py-0.5 font-mono text-[12.5px]">
              @theme {"{"} --color-flame: #e5091b; --color-ember: #ff5a00; --color-gold: #f5b400; {"}"}
            </code>
          </li>
        </ol>
      ) : (
        <>
          <CommandBar command={command} />
          <p className="mt-2.5 text-[13px] text-[#6f6a63]">
            {mode === "url"
              ? "Run it inside an app made with create-forgestack. No app yet? Run npx create-forgestack my-app first."
              : "Short names work once @forgestack is in your components.json. See Install for the two lines."}
          </p>
        </>
      )}
    </div>
  );
}
