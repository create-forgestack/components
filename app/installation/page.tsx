import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/header";
import { CommandBar } from "@/components/install";
import { highlight } from "@/lib/highlight";
import { SITE_URL, itemUrl, links } from "@/lib/site";

export const metadata: Metadata = { title: "Install", description: "Add ForgeStack parts to an app made with create-forgestack, using the shadcn CLI." };

const USES = [
  ["src/hooks/useAuth", "handleSignIn, handleSignUp, handleGoogleAuth, handleLogout"],
  ["src/hooks/useDB", "addData and the Firestore db"],
  ["src/hooks/useStorage", "uploadFile into Firebase Storage"],
  ["src/hooks/useImageKit", "sendData for ImageKit uploads"],
  ["src/hooks/useRealtimeDB", "subscribeToData for Realtime Database"],
  ["src/context/usercontext", "useUser() and the users/<uid> profile"],
  ["src/components/ui", "Button, Input, Label, Avatar, DropdownMenu"],
];

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="relative grid gap-4 pl-14">
      <span className="absolute left-0 top-0 grid size-9 place-items-center rounded-xl border border-line bg-white font-mono text-sm font-semibold text-ember shadow-sm">
        {n}
      </span>
      <h2 className="pt-1 text-xl font-semibold tracking-tight">{title}</h2>
      <div className="grid min-w-0 gap-4 text-[15px] leading-relaxed text-[#4a453f]">{children}</div>
    </li>
  );
}

export default async function Installation() {
  const registriesHtml = await highlight(
    JSON.stringify({ registries: { "@forgestack": `${SITE_URL}/r/{name}.json` } }, null, 2),
    "json",
  );
  const code = "font-mono text-[13px] rounded bg-black/5 px-1.5 py-0.5 text-ink";

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#a39b90]">Install</p>
        <h1 className="mt-3 text-4xl font-bold tracking-[-0.035em] sm:text-5xl">Add parts in one command</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-[#6f6a63]">
          The parts are made for apps created with create-forgestack. They don&apos;t bring their own copies of
          Firebase setup, auth or UI: they call the hooks and components your template already has, so everything stays
          in one place you can read and change.
        </p>

        <ol className="mt-14 grid gap-14">
          <Step n={1} title="Start from the template">
            <p>
              Create the app with <a href={links.home} className="font-medium text-ink underline decoration-ember/50 underline-offset-4">create-forgestack</a>.
              It sets up Next.js, Firebase, the hooks and <code className={code}>components.json</code>.
            </p>
            <CommandBar command="npx create-forgestack my-app" />
            <p>Already have a ForgeStack app? Skip to step 2.</p>
          </Step>

          <Step n={2} title="Add a part">
            <p>Copy the command from any part&apos;s page. For example:</p>
            <CommandBar command={`npx shadcn@latest add ${itemUrl("auth-card")}`} />
            <p>
              The file lands in <code className={code}>components/</code> (or <code className={code}>components/ui/</code> for
              primitives), and the three fire colors are added to your CSS.
            </p>
          </Step>

          <Step n={3} title="Optional: use short names">
            <p>
              Add the registry to <code className={code}>components.json</code> once:
            </p>
            <div className="overflow-hidden rounded-2xl bg-[#101010] text-white">
              <div className="shiki-wrap" dangerouslySetInnerHTML={{ __html: registriesHtml }} />
            </div>
            <p>Then add parts by name, several at a time:</p>
            <CommandBar command="npx shadcn@latest add @forgestack/auth-card @forgestack/live-list" />
          </Step>

          <Step n={4} title="What the parts use from your template">
            <ul className="grid gap-2">
              {USES.map(([file, what]) => (
                <li key={file} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <code className={code}>{file}</code>
                  <span>{what}</span>
                </li>
              ))}
            </ul>
            <p>
              Change a hook and every part that uses it follows. Each Firebase part still takes its own handlers, for tests or
              an API route.
            </p>
          </Step>

          <Step n={5} title="Let your AI agent do it">
            <p>
              With step 3 done, give Claude Code, Cursor or VS Code the shadcn MCP server. It can then list, read and add
              ForgeStack parts by name:
            </p>
            <CommandBar command="npx shadcn@latest mcp init --client claude" />
            <p>
              There&apos;s also a plain list for agents at{" "}
              <a href="/llms.txt" className="font-mono text-[13px] text-ink underline decoration-ember/50 underline-offset-4">
                /llms.txt
              </a>
              .
            </p>
          </Step>
        </ol>

        <div className="mt-16 flex flex-wrap items-center gap-3 border-t border-line pt-8">
          <Link href="/#catalog" className="inline-flex h-11 items-center rounded-xl bg-linear-100 from-flame via-ember to-gold px-5 text-sm font-semibold text-white hover:brightness-110">
            Browse the parts
          </Link>
          <Link href="/parts/auth-card" className="inline-flex h-11 items-center rounded-xl border border-line bg-white px-5 text-sm font-medium hover:bg-black/[0.03]">
            Start with Auth card
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
