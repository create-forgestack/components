// Writes public/llms.txt: a plain list of the parts for AI agents.
import { readFileSync, writeFileSync } from "node:fs";

const site = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");
const { items } = JSON.parse(readFileSync("registry.json", "utf8"));

const lines = [
  "# ForgeStack parts",
  "",
  "> Copy-and-paste components for ForgeStack (Next.js 16 + Firebase + Tailwind 4) apps, served as a shadcn registry.",
  "",
  "Install one: npx shadcn@latest add " + site + "/r/<name>.json",
  'Or add to components.json: "registries": { "@forgestack": "' + site + '/r/{name}.json" } and run npx shadcn@latest add @forgestack/<name>',
  "Firebase parts import { auth, db, storage } from @/lib/firebase and accept their own handlers instead.",
  "",
  "## Parts",
  "",
  ...items.map((i) => `- [${i.title}](${site}/parts/${i.name}): ${i.description} Registry item: ${site}/r/${i.name}.json`),
  "",
];
writeFileSync("public/llms.txt", lines.join("\n"));
console.log(`public/llms.txt: ${items.length} parts`);
