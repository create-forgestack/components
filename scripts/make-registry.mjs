// Writes registry.json from the list below. Run: node scripts/make-registry.mjs
import { writeFileSync } from "node:fs";

const fire = { flame: "#e5091b", ember: "#ff5a00", gold: "#f5b400" };

// Every part is made for apps created with `npx create-forgestack`: it imports the template's own
// hooks, user context, lib/firebase and components/ui instead of shipping copies of them.
const docs = (group) =>
  group === "firebase"
    ? "Built for create-forgestack apps. It uses the template's src/hooks, src/context/usercontext and src/lib/firebase, so start with: npx create-forgestack my-app"
    : null;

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
  ["auth-card", "component", "Auth card", "Sign in, sign up, Google and password reset through the template's useAuth hooks, with plain-English errors. Saves the users/<uid> profile that UserProvider reads.", ["firebase"], "firebase"],
  ["auth-gate", "component", "Auth gate", "Shows content only to signed-in users, from the template's useUser() context.", ["firebase"], "firebase"],
  ["upload-dropzone", "component", "Upload dropzone", "Drag-and-drop uploads through the template's useStorage (Firebase Storage) or useImageKit, with progress and size limits.", ["firebase"], "firebase"],
  ["waitlist-form", "component", "Waitlist form", "Email sign-up saved once per address with the template's addData.", ["firebase"], "firebase"],
  ["live-list", "component", "Live list", "A list kept live from Firestore (the template's db) or Realtime Database (subscribeToData), with loading, empty and error states.", ["firebase"], "firebase"],
  ["user-menu", "component", "User menu", "The signed-in user from useUser(), in the template's dropdown and avatar, signing out with handleLogout.", ["firebase"], "firebase"],
  ["comments", "component", "Comments", "A live comment thread with avatars, names, relative times and a composer. Writes through addData and listens to Firestore.", ["firebase"], "firebase"],
  ["profile-card", "component", "Profile card", "Avatar with upload and an editable display name, kept in step between Firebase Auth and users/<uid>.", ["firebase"], "firebase"],
  ["poll-card", "component", "Poll card", "A poll with live result bars, one vote per user and a changeable vote, stored as votes.<uid> in a Firestore doc.", ["firebase"], "firebase"],
  ["notification-bell", "component", "Notification bell", "A bell with an unread count and a dropdown of notifications from the signed-in user's Firestore subcollection, with mark-as-read.", ["firebase"], "firebase"],
  ["presence-avatars", "component", "Presence avatars", "A stack of avatars with live green dots for who's online, backed by Realtime Database and onDisconnect.", ["firebase"], "firebase"],
  ["reaction-bar", "component", "Reaction bar", "Emoji reactions with live counts and one reaction per person. Tap again to remove it.", ["firebase"], "firebase"],
  ["activity-feed", "component", "Activity feed", "A live timeline of who did what, with colour-coded icon tiles and relative times.", ["firebase"], "firebase"],
  ["review-card", "component", "Review card", "Star ratings with a live average and distribution, plus a form that saves one review per person.", ["firebase"], "firebase"],
  ["pricing-table", "component", "Pricing table", "Plans with a monthly/yearly switch and a highlighted plan.", ["lucide-react"], "sections"],
  ["dashboard-shell", "component", "Dashboard shell", "App layout with sidebar, slide-in menu on phones and a sticky top bar.", ["lucide-react"], "sections"],
];

// The template already ships these, so the CLI shouldn't install (and upgrade) them.
const fromTemplate = new Set(["firebase", "lucide-react"]);

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "forgestack",
  homepage: "https://github.com/create-forgestack/components",
  items: items.map(([name, type, title, description, dependencies, group = "ui"]) => ({
    name,
    type: `registry:${type}`,
    title,
    description,
    ...(docs(group) ? { docs: docs(group) } : {}),
    ...(dependencies.some((d) => !fromTemplate.has(d)) ? { dependencies: dependencies.filter((d) => !fromTemplate.has(d)) } : {}),
    files: [{ path: `registry/forgestack/${name}/${name}.tsx`, type: `registry:${type}` }],
    cssVars: { light: fire, dark: fire },
    categories: [group],
  })),
};

writeFileSync("registry.json", JSON.stringify(registry, null, 2) + "\n");
console.log(`registry.json: ${registry.items.length} items`);
