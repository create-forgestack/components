import registry from "@/registry.json";

export type Group = "firebase" | "ui" | "sections";

export const GROUPS: { id: Group; title: string; blurb: string }[] = [
  { id: "firebase", title: "Firebase blocks", blurb: "Wired to Auth, Firestore and Storage through your @/lib/firebase. Pass your own handlers to use anything else." },
  { id: "ui", title: "Primitives", blurb: "Small parts with the ForgeStack look. No Firebase, few dependencies." },
  { id: "sections", title: "Sections", blurb: "Whole areas of a page you'd otherwise build on day one." },
];

export type Prop = [name: string, type: string, def: string, description: string];

export type Doc = {
  usage: string;
  props: Prop[];
  notes?: string[];
};

export type Part = {
  name: string;
  title: string;
  description: string;
  type: string;
  group: Group;
  dependencies: string[];
  file: string;
  number: string;
};

const ORDER: Group[] = ["firebase", "ui", "sections"];

export const PARTS: Part[] = registry.items
  .map((it) => ({
    name: it.name,
    title: it.title,
    description: it.description,
    type: it.type,
    group: it.categories[0] as Group,
    dependencies: (it as { dependencies?: string[] }).dependencies ?? [],
    file: it.files[0].path,
    number: "",
  }))
  .sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group))
  .map((p, i) => ({ ...p, number: `FS-${String(i + 1).padStart(2, "0")}` }));

export const getPart = (name: string) => PARTS.find((p) => p.name === name);

/** Where the file lands in a project, given the shadcn aliases ForgeStack uses. */
export const targetPath = (p: Part) =>
  `src/components/${p.type === "registry:ui" ? "ui/" : ""}${p.name}.tsx`;

export const importPath = (p: Part) => `@/components/${p.type === "registry:ui" ? "ui/" : ""}${p.name}`;
