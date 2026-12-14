import Link from "next/link";
import { Footer, Header } from "@/components/header";
import { CommandBar } from "@/components/install";
import { Showcase, Thumb } from "@/components/showcase";
import { GROUPS, PARTS } from "@/lib/catalog";
import { itemUrl, links } from "@/lib/site";

const wrap = "mx-auto w-full max-w-7xl px-5 sm:px-8";

// Wider cards in the primitives drawer, so its ten parts fill whole rows.
const WIDE = new Set(["code-block", "terminal"]);

function Words({ text, start = 0 }: { text: string; start?: number }) {
  return text.split(" ").map((w, i) => (
    <span key={i} className="rise mr-[0.22em]" style={{ animationDelay: `${start + i * 100}ms` }}>
      {w}
    </span>
  ));
}

export default function Home() {
  return (
    <>
      <Header />
      <main className="overflow-x-clip">
        <section className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-16 h-[46rem] text-ink/[0.045]"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage: "linear-gradient(to bottom, black 55%, transparent)",
            }}
          />
          <div className={`${wrap} relative grid items-center gap-14 pb-20 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:pb-28`}>
            <div className="min-w-0">
              <p className="rise flex items-center gap-2 text-sm font-medium text-[#6f6a63]">
                <span className="size-2 rounded-full bg-linear-100 from-flame to-gold" />
                {PARTS.length} parts for create-forgestack apps
              </p>
              <h1 className="mt-5 text-[clamp(2.75rem,8.4vw,6.4rem)] font-bold leading-[0.95] tracking-[-0.045em]">
                <span className="block">
                  <Words text="Parts for the" start={60} />
                </span>
                <span className="block">
                  <Words text="app you're" start={360} />
                  <span
                    className="rise inline-block rounded-[0.18em] bg-linear-to-b from-white to-[#f2eee8] px-[0.2em] pb-[0.06em] shadow-[0_0_0_1px_#e1dbd2,inset_0_1px_0_#fff,inset_0_-0.07em_0_#ddd6cb,0_0.12em_0.3em_-0.08em_rgb(0_0_0/0.22)]"
                    style={{ animationDelay: "560ms" }}
                  >
                    shipping
                  </span>
                  <span className="rise" style={{ animationDelay: "640ms" }}>.</span>
                </span>
              </h1>
              <p className="mt-8 max-w-lg text-[17px] leading-relaxed text-[#6f6a63] sm:text-lg">
                Sign-in, uploads, live lists, waitlists and dashboards, built on the hooks your ForgeStack template already
                has. Each part is one file that lands next to them, so you change it like your own code.
              </p>
              <div className="mt-8 max-w-xl">
                <p className="mb-3 text-[13px] text-[#6f6a63]">
                  No app yet? Start with{" "}
                  <code className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-[12.5px] text-ink">npx create-forgestack my-app</code>
                </p>
                <CommandBar big command={`npx shadcn@latest add ${itemUrl("auth-card")}`} />
                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-[#6f6a63]">
                  <Link href="/installation" className="font-medium text-ink underline decoration-ember/50 underline-offset-4 hover:decoration-ember">
                    Set up the @forgestack shortcut
                  </Link>
                  <a href="#catalog" className="hover:text-ink">Browse all {PARTS.length} →</a>
                </p>
              </div>
            </div>
            <div className="hidden min-w-0 sm:block">
              <Showcase />
            </div>
          </div>
        </section>

        <section id="catalog" className="scroll-mt-20 border-t border-line">
          {GROUPS.map((g, gi) => {
            const parts = PARTS.filter((p) => p.group === g.id);
            return (
              <div key={g.id} className={`${wrap} py-16 sm:py-20 ${gi ? "border-t border-dashed border-line" : ""}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#a39b90]">
                      Drawer {String(gi + 1).padStart(2, "0")} · {parts.length} parts
                    </p>
                    <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">{g.title}</h2>
                  </div>
                  <p className="max-w-md text-[15px] leading-relaxed text-[#6f6a63]">{g.blurb}</p>
                </div>
                <div className={`mt-10 grid gap-4 sm:grid-cols-2 ${g.id === "sections" ? "" : "lg:grid-flow-dense lg:grid-cols-3"}`}>
                  {parts.map((p) => (
                    <article
                      key={p.name}
                      className={`group relative flex ${WIDE.has(p.name) ? "lg:col-span-2" : ""} flex-col overflow-hidden rounded-3xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-[0_30px_60px_-36px_rgb(20_10_0/0.45)]`}
                    >
                      <div className="relative h-64 overflow-hidden border-b border-line bg-background">
                        <div
                          aria-hidden
                          className="absolute inset-0 text-ink/[0.05]"
                          style={{
                            backgroundImage:
                              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
                            backgroundSize: "24px 24px",
                          }}
                        />
                        <div className="relative h-full px-4 pb-4 pt-10">
                          <Thumb name={p.name} />
                        </div>
                        <span className="absolute left-3 top-3 rounded-md border border-line bg-white/90 px-1.5 py-0.5 font-mono text-[10.5px] text-[#8a837a] backdrop-blur">
                          {p.number}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="flex items-center justify-between gap-3 text-lg font-semibold tracking-tight">
                          <Link href={`/parts/${p.name}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                            {p.title}
                          </Link>
                          <span aria-hidden className="text-[#b8b0a5] transition group-hover:translate-x-0.5 group-hover:text-ember">
                            →
                          </span>
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#6f6a63]">{p.description}</p>
                      </div>
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 rounded-3xl ring-2 ring-transparent transition group-has-[a:focus-visible]:ring-ember"
                      />
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        <section className="bg-soot text-[#f5f1ea]">
          <div className={`${wrap} grid gap-12 py-20 lg:grid-cols-2 lg:items-center`}>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-white/40">For you and your agent</p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                Your AI agent can add parts{" "}
                <span className="bg-linear-100 from-flame via-ember to-gold bg-clip-text text-transparent">by name</span>.
              </h2>
              <p className="mt-5 max-w-lg leading-relaxed text-white/60">
                Add the registry to components.json once. Then you, Claude Code or Cursor can ask for
                &ldquo;@forgestack/live-list&rdquo; through the shadcn CLI or its MCP server, and get the real file.
              </p>
              <div className="mt-8 flex flex-wrap gap-3 text-sm">
                <Link href="/installation" className="inline-flex h-11 items-center rounded-xl bg-linear-100 from-flame via-ember to-gold px-5 font-semibold text-white hover:brightness-110">
                  Set it up
                </Link>
                <a href={links.home} className="inline-flex h-11 items-center rounded-xl border border-white/15 px-5 font-medium text-white/80 hover:bg-white/5">
                  New app? Start with ForgeStack
                </a>
              </div>
            </div>
            <pre className="min-w-0 overflow-x-auto rounded-2xl border border-white/10 bg-black/30 p-5 font-mono text-[13px] leading-7 text-white/70">
              <span className="text-white/35">{"// components.json"}</span>
              {"\n{\n  "}
              <span className="text-[#9be7a8]">&quot;registries&quot;</span>
              {": {\n    "}
              <span className="text-[#9be7a8]">&quot;@forgestack&quot;</span>
              {": "}
              <span className="text-[#ffd27a]">&quot;{itemUrl("{name}")}&quot;</span>
              {"\n  }\n}\n\n"}
              <span className="text-ember">$</span>
              {" npx shadcn@latest add @forgestack/live-list"}
            </pre>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
