import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bench } from "@/components/bench";
import { Footer, Header } from "@/components/header";
import { Install } from "@/components/install";
import { PartsChips, PartsSidebar } from "@/components/parts-nav";
import { GROUPS, PARTS, getPart, importPath, targetPath } from "@/lib/catalog";
import { DOCS } from "@/lib/docs";
import { highlight } from "@/lib/highlight";
import { itemUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return PARTS.map((p) => ({ name: p.name }));
}

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> {
  const part = getPart((await params).name);
  return part ? { title: part.title, description: part.description } : {};
}

const TALL = new Set(["dashboard-shell", "pricing-table", "auth-card"]);

export default async function PartPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const part = getPart(name);
  if (!part) notFound();

  const doc = DOCS[name];
  const source = await readFile(path.join(process.cwd(), "registry", "forgestack", part.name, `${part.name}.tsx`), "utf8");
  const [codeHtml, usageHtml] = await Promise.all([highlight(source), highlight(doc.usage)]);
  const group = GROUPS.find((g) => g.id === part.group)!;
  const i = PARTS.indexOf(part);
  const prev = PARTS[i - 1];
  const next = PARTS[i + 1];
  const lines = source.split("\n").length;

  return (
    <>
      <Header />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-20 pt-6 sm:px-8 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:pt-10">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto pb-6">
            <PartsSidebar current={name} />
          </div>
        </aside>

        <main className="min-w-0">
          <div className="lg:hidden">
            <PartsChips current={name} />
          </div>

          <p className="mt-6 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#a39b90] lg:mt-0">
            <span className="text-ember">{part.number}</span>
            <span>/</span>
            {group.title}
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-[-0.035em] sm:text-5xl">{part.title}</h1>
          <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-[#6f6a63]">{part.description}</p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[#6f6a63]">{lines} lines</span>
            <span className="rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[#6f6a63]">{targetPath(part)}</span>
            {part.dependencies.map((d) => (
              <span key={d} className="rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[#6f6a63]">
                {d}
              </span>
            ))}
          </div>

          <div className="mt-8">
            <Bench name={name} number={part.number} codeHtml={codeHtml} file={targetPath(part)} tall={TALL.has(name)} />
          </div>

          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-tight">Install</h2>
            <div className="mt-4">
              <Install name={name} url={itemUrl(name)} deps={part.dependencies} target={targetPath(part)} />
            </div>
          </section>

          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-tight">Use it</h2>
            <p className="mt-1.5 text-sm text-[#6f6a63]">
              Import from <code className="font-mono text-[13px] text-ink">{importPath(part)}</code>.
            </p>
            <div className="mt-4 overflow-hidden rounded-2xl bg-[#101010] text-white">
              <div className="shiki-wrap" dangerouslySetInnerHTML={{ __html: usageHtml }} />
            </div>
          </section>

          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-tight">Props</h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
              <table className="w-full min-w-[36rem] text-left text-sm">
                <thead className="border-b border-line text-xs text-[#8a837a]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Prop</th>
                    <th className="px-4 py-2.5 font-medium">Type</th>
                    <th className="px-4 py-2.5 font-medium">Default</th>
                    <th className="px-4 py-2.5 font-medium">What it does</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {doc.props.map(([prop, type, def, desc]) => (
                    <tr key={prop} className="align-top">
                      <td className="px-4 py-3 font-mono text-[12.5px] font-medium text-ink">{prop}</td>
                      <td className="px-4 py-3 font-mono text-[12px] text-[#b23d00]">{type}</td>
                      <td className="px-4 py-3 font-mono text-[12px] text-[#6f6a63]">{def}</td>
                      <td className="px-4 py-3 text-[#4a453f]">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {doc.notes && (
            <section className="mt-12">
              <h2 className="text-xl font-semibold tracking-tight">Good to know</h2>
              <ul className="mt-4 grid gap-2">
                {doc.notes.map((n) => (
                  <li key={n} className="flex gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm leading-relaxed text-[#4a453f]">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-linear-100 from-flame to-gold" />
                    {n}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <nav className="mt-16 grid grid-cols-2 gap-3 border-t border-line pt-6 text-sm">
            {prev ? (
              <Link href={`/parts/${prev.name}`} className="group rounded-xl p-3 transition hover:bg-black/[0.03]">
                <span className="text-xs text-[#8a837a]">← Previous</span>
                <span className="mt-0.5 block font-medium">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/parts/${next.name}`} className="rounded-xl p-3 text-right transition hover:bg-black/[0.03]">
                <span className="text-xs text-[#8a837a]">Next →</span>
                <span className="mt-0.5 block font-medium">{next.title}</span>
              </Link>
            )}
          </nav>
        </main>
      </div>
      <Footer />
    </>
  );
}
