// Writes registry.json from the list below. Run: node scripts/make-registry.mjs
import { writeFileSync } from "node:fs";

const fire = { flame: "#e5091b", ember: "#ff5a00", gold: "#f5b400" };

const items = [
  ["fire-button", "ui", "Fire button", "The ForgeStack button: fire gradient, ink, outline and ghost, with a loading state.", []],
  ["keycap", "ui", "Keycap", "A physical-looking key for shortcuts, or for one word in a headline.", []],
  ["copy-button", "ui", "Copy button", "Copies text with an icon that flips to a check. Has a fallback for blocked clipboards.", ["lucide-react"]],
  ["code-block", "ui", "Code block", "A dark code panel with file name, copy button, line numbers, marked lines and light highlighting. No dependencies.", ["lucide-react"]],
  ["terminal", "ui", "Terminal", "Types out commands and prints output line by line when it scrolls into view. Has Replay.", []],
  ["status-pill", "ui", "Status pill", "A status label with a dot for deploys, jobs and payments: live, building, queued, failed, idle.", []],
  ["stat-card", "ui", "Stat card", "A metric tile with change against last period and a fire-gradient sparkline.", []],
  ["password-input", "ui", "Password input", "Password field with show/hide and an optional four-step strength meter.", ["lucide-react"]],
  ["empty-state", "ui", "Empty state", "What to show when a list or page has nothing in it yet, with an action.", []],
  ["grid-paper", "ui", "Grid paper", "Faint graph-paper lines for the back of a hero or section, with a fade.", []],
  ["auth-card", "component", "Auth card", "Sign in, sign up, Google and password reset on Firebase Auth, with plain-English errors.", ["lucide-react", "firebase"], "firebase"],
  ["auth-gate", "component", "Auth gate", "Shows content only to signed-in users, plus a useAuthUser() hook.", ["firebase"], "firebase"],
  ["upload-dropzone", "component", "Upload dropzone", "Drag-and-drop uploads to Firebase Storage with per-file progress and size limits.", ["lucide-react", "firebase"], "firebase"],
  ["waitlist-form", "component", "Waitlist form", "Email sign-up that saves to Firestore once per address. Swap in any handler.", ["lucide-react", "firebase"], "firebase"],
  ["live-list", "component", "Live list", "A list that stays in sync with a Firestore collection, with loading, empty and error states.", ["firebase"], "firebase"],
  ["user-menu", "component", "User menu", "Avatar button with an account menu and sign out. Falls back to initials.", ["lucide-react", "firebase"], "firebase"],
  ["pricing-table", "component", "Pricing table", "Plans with a monthly/yearly switch and a highlighted plan.", ["lucide-react"], "sections"],
  ["dashboard-shell", "component", "Dashboard shell", "App layout with sidebar, slide-in menu on phones and a sticky top bar.", ["lucide-react"], "sections"],
];

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "forgestack",
  homepage: "https://github.com/create-forgestack/components",
  items: items.map(([name, type, title, description, dependencies, group = "ui"]) => ({
    name,
    type: `registry:${type}`,
    title,
    description,
    ...(dependencies.length ? { dependencies } : {}),
    files: [{ path: `registry/forgestack/${name}/${name}.tsx`, type: `registry:${type}` }],
    cssVars: { light: fire, dark: fire },
    categories: [group],
  })),
};

writeFileSync("registry.json", JSON.stringify(registry, null, 2) + "\n");
console.log(`registry.json: ${registry.items.length} items`);
