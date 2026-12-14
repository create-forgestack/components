import Link from "next/link";
import { GROUPS, PARTS } from "@/lib/catalog";

export function PartsSidebar({ current }: { current?: string }) {
  return (
    <nav aria-label="Parts" className="grid gap-6 text-sm">
      {GROUPS.map((g) => (
        <div key={g.id}>
          <p className="mb-2 px-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#a39b90]">{g.title}</p>
          <ul className="grid gap-0.5">
            {PARTS.filter((p) => p.group === g.id).map((p) => {
              const on = p.name === current;
              return (
                <li key={p.name}>
                  <Link
                    href={`/parts/${p.name}`}
                    aria-current={on ? "page" : undefined}
                    className={`flex h-8 items-center gap-2.5 rounded-lg px-2.5 transition ${
                      on ? "bg-white font-medium text-ink shadow-sm ring-1 ring-line" : "text-[#6f6a63] hover:bg-black/[0.04] hover:text-ink"
                    }`}
                  >
                    <span className={`font-mono text-[10.5px] ${on ? "text-ember" : "text-[#b8b0a5]"}`}>{p.number.slice(3)}</span>
                    {p.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function PartsChips({ current }: { current?: string }) {
  return (
    <nav aria-label="Parts" className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8">
      {PARTS.map((p) => {
        const on = p.name === current;
        return (
          <Link
            key={p.name}
            href={`/parts/${p.name}`}
            aria-current={on ? "page" : undefined}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-[13px] transition ${
              on ? "border-ink bg-ink text-paper" : "border-line bg-white text-[#6f6a63] hover:text-ink"
            }`}
          >
            {p.title}
          </Link>
        );
      })}
    </nav>
  );
}
