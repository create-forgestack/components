import type { Doc } from "./catalog";

export const DOCS: Record<string, Doc> = {
  "auth-card": {
    usage: `"use client";
import { useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth-card";

export default function LoginPage() {
  const router = useRouter();
  return (
    <main className="grid min-h-svh place-items-center p-4">
      <AuthCard onSuccess={() => router.push("/dashboard")} />
    </main>
  );
}`,
    props: [
      ["onSuccess", "(mode) => void", "-", "Runs after sign-in, sign-up or Google. Redirect here."],
      ["defaultMode", '"sign-in" | "sign-up"', '"sign-in"', "Which tab opens first."],
      ["google", "boolean", "true", "Show Continue with Google."],
      ["handlers", "Partial<AuthHandlers>", "useAuth hooks", "Replace signIn, signUp, google or resetPassword."],
      ["brand", "ReactNode", "-", "Your logo above the title."],
    ],
    notes: [
      "Uses handleSignIn, handleSignUp and handleGoogleAuth from your src/hooks/useAuth, and writes users/<uid> with addData so useUser() has the name.",
      "Turn on Email/Password and Google under Authentication > Sign-in method in the Firebase console.",
      "Errors are turned into plain sentences by authErrorMessage(), which you can reuse.",
    ],
  },
  "auth-gate": {
    usage: `"use client";
import { AuthGate } from "@/components/auth-gate";
import { AuthCard } from "@/components/auth-card";

export default function Dashboard() {
  return (
    <AuthGate fallback={<AuthCard />}>
      {(user) => <h1>Hi {user.displayName}</h1>}
    </AuthGate>
  );
}`,
    props: [
      ["children", "ReactNode | (user) => ReactNode", "-", "What signed-in users see."],
      ["fallback", "ReactNode", "null", "What signed-out visitors see."],
      ["loading", "ReactNode", "skeleton", "Shown while Firebase checks the session."],
    ],
    notes: [
      "This hides UI only. Protect the data with Firestore and Storage security rules.",
      "Reads useUser() from your src/context/usercontext. On templates older than 2.3 it can't tell checking from signed out, so the fallback shows for a moment.",
    ],
  },
  "upload-dropzone": {
    usage: `<UploadDropzone
  accept="image/*"
  path={(file) => \`avatars/\${user.uid}/\${file.name}\`}
  onUploaded={(url) => saveAvatar(url)}
/>`,
    props: [
      ["accept", "string", "-", 'Same as the input, like "image/*".'],
      ["multiple", "boolean", "true", "Allow several files."],
      ["maxSizeMB", "number", "4", "Bigger files are refused before upload. Matches the template's /api/upload limit."],
      ["path", "(file) => string", "uploads/<time>-<name>", "Where the file goes in your bucket."],
      ["onUploaded", "(url, file) => void", "-", "Gets the download URL."],
      ["provider", '"firebase" | "imagekit"', '"firebase"', "uploadFile from useStorage, or sendData from useImageKit."],
      ["upload", "UploadFn", "-", "Any other store, like S3, or a mock."],
    ],
    notes: [
      "Storage rules decide who can write where. Match the path you pick here.",
      "Progress shows with create-forgestack 2.3 and later. Older templates show a moving bar instead.",
      "If the upload is refused, the row shows why, using your server's own message (for example the ImageKit size or type rules).",
    ],
  },
  "waitlist-form": {
    usage: `<WaitlistForm
  collectionName="waitlist"
  note="No spam. One email when it's your turn."
/>`,
    props: [
      ["collectionName", "string", '"waitlist"', "Firestore collection for each sign-up."],
      ["onJoin", "(email) => Promise", "addData", "Send it to your own API or email tool instead."],
      ["buttonLabel", "string", '"Join the waitlist"', "Text on the button."],
      ["successMessage", "ReactNode", "-", "Shown after a sign-up."],
      ["note", "ReactNode", "-", "Small text under the field."],
    ],
    notes: [
      "Each email is saved once, as the document id. Allow only create in your rules: match /waitlist/{id} { allow create: if true; }",
    ],
  },
  "live-list": {
    usage: `<LiveList<Todo>
  path={\`users/\${user.uid}/todos\`}
  orderBy="createdAt"
  limit={50}
  renderItem={(todo) => <div className="px-4 py-3">{todo.title}</div>}
/>`,
    props: [
      ["path", "string", "-", "Firestore collection path, or a Realtime Database path."],
      ["source", '"firestore" | "realtime"', '"firestore"', "Firestore uses your db from useDB, Realtime uses subscribeToData."],
      ["orderBy / direction / limit", "string / asc|desc / number", "- / desc / -", "Query options."],
      ["renderItem", "(doc) => ReactNode", "-", "One row. doc.id is included."],
      ["empty", "ReactNode", "Nothing here yet.", "Shown for an empty collection."],
      ["subscribe", "SubscribeFn", "-", "Any other live source, or a mock."],
    ],
    notes: ["orderBy with a filter may need a Firestore index. The console error links straight to creating it."],
  },
  "user-menu": {
    usage: `"use client";
import { UserMenu } from "@/components/user-menu";

// Shows nothing when signed out. The user comes from your useUser() context.
export function Account() {
  return <UserMenu items={[{ label: "Settings", href: "/settings" }]} />;
}`,
    props: [
      ["user", "{ displayName, email, photoURL }", "useUser()", "Pass one to show someone else, or null to hide."],
      ["items", "{ label, href?, onSelect?, icon? }[]", "[]", "Rows above Sign out."],
      ["onSignOut", "() => Promise", "handleLogout", "Replace if you sign out elsewhere."],
      ["onSignedOut", "() => void", "-", "Runs after signing out, for example to go home."],
      ["showName", "boolean", "true", "Name next to the avatar on wider screens."],
    ],
  },
  comments: {
    usage: `<Comments
  path={\`posts/\${postId}/comments\`}
  placeholder="Join the conversation…"
/>`,
    props: [
      ["path", "string", '"comments"', "Firestore collection the comments live in."],
      ["subscribe", "SubscribeFn<Comment>", "onSnapshot on path", "Any live source, or a mock in a test. Wins over path."],
      ["onSend", "(text) => void", "addData into path", "Send through your own API or queue instead."],
      ["user", "{ uid, displayName, photoURL }", "useUser()", "Show a specific person, or null for signed out."],
      ["title / placeholder / empty", "ReactNode / string / ReactNode", "-", "Header, input hint and empty state."],
    ],
    notes: [
      "Each comment writes uid, author, photoURL, text and createdAt with addData, so the template's rules can check ownership.",
      "Allow read and create on your comments path in firestore.rules; a live list needs read.",
    ],
  },
  "profile-card": {
    usage: `<ProfileCard
  onSaved={(patch) => toast.success("Profile updated")}
  uploadPath={(uid, file) => \`users/\${uid}/avatar/\${file.name}\`}
/>`,
    props: [
      ["user", "PartUser | null", "useUser()", "Show someone specific, or null for signed out."],
      ["onSave", "(patch) => void", "updateProfile + users/<uid>", "Save through your own API instead."],
      ["upload", "(file) => Promise<string>", "uploadFile into Storage", "Bring your own image host."],
      ["uploadPath", "(uid, file) => string", "users/<uid>/avatar-<time>-<name>", "Where the avatar goes in the bucket."],
      ["onSaved", "(patch) => void", "-", "Runs after a successful save."],
    ],
    notes: [
      "The default save calls updateProfile on Firebase Auth and merges the same values into users/<uid>, so useUser() stays in step.",
      "The default upload uses useStorage; update storage.rules to allow writes to the path you choose.",
    ],
  },
  "poll-card": {
    usage: `<PollCard
  path="polls/welcome"
  user={user}
/>`,
    props: [
      ["path", "string", '"polls/welcome"', "One Firestore doc holding the question, options and votes."],
      ["poll", "PollState", "-", "A static poll for previews or tests. Wins over subscribe."],
      ["subscribe", "SubscribeFn<PollState>", "onSnapshot on path", "Another live source."],
      ["onVote", "(optionId) => void", "updateDoc votes.<uid>", "Record a vote through your own API."],
      ["user", "PartUser | null", "useUser()", "Needed to know who voted."],
    ],
    notes: [
      "Votes live at votes.<uid>, so one person gets one vote and can change it by tapping another option.",
      "Allow read, create and update on the poll doc; update is what lets people change their vote.",
    ],
  },
  "notification-bell": {
    usage: `<NotificationBell
  path={(uid) => \`users/\${uid}/notifications\`}
/>`,
    props: [
      ["user", "PartUser | null", "useUser()", "Whose notifications to show."],
      ["path", "(uid) => string", "users/<uid>/notifications", "Collection holding the notices."],
      ["subscribe", "SubscribeFn<Notice>", "onSnapshot on path", "A mock or another live source."],
      ["onRead / onReadAll", "(id | ids) => void", "updateDoc read: true", "Mark-as-read through your own API."],
      ["label", "string", '"Notifications"', "Accessible label and dropdown title."],
    ],
    notes: [
      "Each notice needs title, read and createdAt; kind can be info, success, warning or fire to pick an icon and colour.",
      "Allow read and update on the user's notifications subcollection in firestore.rules.",
    ],
  },
  "presence-avatars": {
    usage: `<PresenceAvatars path="presence" max={5} />
// Publish yourself for 30 seconds of activity with publishPresence(user, "presence").`,
    props: [
      ["path", "string", '"presence"', "Realtime Database node of uid -> status."],
      ["subscribe", "SubscribeFn<...>", "subscribeToData on path", "A mock or another source; also disables the heartbeat."],
      ["heartbeat", "boolean", "true (false with subscribe)", "Write this user's online state and clear it on disconnect."],
      ["max", "number", "5", "Avatars before the +N counter."],
      ["user / label", "PartUser / string", "useUser() / online now", "Who to publish, and the caption."],
    ],
    notes: [
      "publishPresence uses onDisconnect, so a closed tab flips the user offline even if the cleanup never runs.",
      "Allow read and write on the presence node in database.rules.json, and give it an indexOn for lastSeen if you sort by it.",
    ],
  },
  "reaction-bar": {
    usage: `<ReactionBar
  path="posts/welcome"
  reactions={[{ id: "fire", emoji: "🔥", label: "Fire" }]}
/>`,
    props: [
      ["path", "string", '"reactions/welcome"', "One doc holding reactions.<uid>."],
      ["reactions", "Reaction[]", "like, love, fire, party", "Which emoji to offer."],
      ["value / subscribe", "ReactionState / SubscribeFn", "onSnapshot on path", "A static value or another live source."],
      ["onReact", "(id) => void", "updateDoc", "Record or remove the reaction yourself."],
      ["user", "PartUser | null", "useUser()", "Needed to know which reaction is yours."],
    ],
    notes: ["Tapping your current reaction removes it with deleteField(), so counts never double up."],
  },
  "activity-feed": {
    usage: `<ActivityFeed
  path="activity"
  empty={<p>Nothing yet.</p>}
/>`,
    props: [
      ["path", "string", '"activity"', "Firestore collection of activity docs."],
      ["subscribe", "SubscribeFn<Activity>", "onSnapshot on path", "A mock or another live source."],
      ["title / empty", "ReactNode", '"Recent activity" / message', "Header and empty state."],
    ],
    notes: ["Each item needs actor, action and createdAt; kind picks the icon and colour: create, update, delete, comment, join or fire."],
  },
  "review-card": {
    usage: `<ReviewCard
  path="reviews"
  onSubmit={(rating, text) => saveReview(rating, text)}
/>`,
    props: [
      ["path", "string", '"reviews"', "Firestore collection of reviews."],
      ["subscribe", "SubscribeFn<Review>", "onSnapshot on path", "A mock or another live source."],
      ["onSubmit", "(rating, text) => void", "addData into path", "Save through your own API or moderation queue."],
      ["user", "PartUser | null", "useUser()", "Needed to label the review."],
      ["title", "ReactNode", '"Reviews"', "Header text."],
    ],
    notes: ["The average and distribution update from the live list; a review needs rating, text, author and createdAt."],
  },
  "pricing-table": {
    usage: `<PricingTable
  currency="₹"
  plans={[
    { name: "Free", description: "To try it", monthly: 0, features: ["1 project"], cta: "Start", href: "/signup" },
    { name: "Pro", description: "For real users", monthly: 399, yearly: 333, features: ["Everything"], cta: "Buy", featured: true },
  ]}
  onSelect={(plan, billing) => startCheckout(plan, billing)}
/>`,
    props: [
      ["plans", "Plan[]", "-", "monthly: 0 shows Free, null shows Let's talk."],
      ["currency", "string", '"$"', "Shown before prices."],
      ["yearlyNote", "string", '"Save 20%"', "Badge on the yearly switch."],
      ["onSelect", "(plan, billing) => void", "-", "For plans without href, like a checkout."],
    ],
  },
  "dashboard-shell": {
    usage: `// app/(app)/layout.tsx
import { DashboardShell } from "@/components/dashboard-shell";
import { LayoutDashboard, Settings } from "lucide-react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell
      brand="My app"
      nav={[
        { label: "Overview", href: "/dashboard", icon: <LayoutDashboard /> },
        { label: "Settings", href: "/settings", icon: <Settings /> },
      ]}
      title="Overview"
    >
      {children}
    </DashboardShell>
  );
}`,
    props: [
      ["brand", "ReactNode", "-", "Top of the sidebar."],
      ["nav", "{ label, href, icon?, badge? }[]", "-", "Sidebar links."],
      ["active", "string", "-", "The href to mark as current. Pass usePathname()."],
      ["title / actions", "ReactNode", "-", "Left and right of the top bar."],
      ["footer", "ReactNode", "-", "Bottom of the sidebar."],
    ],
  },
  "fire-button": {
    usage: `<FireButton onClick={deploy} loading={deploying}>Deploy</FireButton>

// Same look on a Link:
<Link href="/start" className={fireButtonClasses({ variant: "ink" })}>Get started</Link>`,
    props: [
      ["variant", '"fire" | "ink" | "outline" | "ghost"', '"fire"', "Look of the button."],
      ["size", '"sm" | "md" | "lg" | "icon"', '"md"', "Height and padding."],
      ["loading", "boolean", "false", "Spinner, same width, no clicks."],
    ],
  },
  keycap: {
    usage: `<h1>Ship in <Keycap size="lg">days</Keycap></h1>
<KeyCombo keys={["⌘", "K"]} />`,
    props: [
      ["size", '"sm" | "md" | "lg"', '"md"', "Size of the key."],
      ["keys", "string[]", "-", "KeyCombo: keys shown together."],
    ],
  },
  "copy-button": {
    usage: `<CopyButton value="npx create-forgestack my-app" />
<CopyButton value={apiKey} showLabel onCopied={() => track("copied_key")} />`,
    props: [
      ["value", "string", "-", "Text for the clipboard."],
      ["showLabel", "boolean", "false", "Show Copy / Copied next to the icon."],
      ["onCopied", "(value) => void", "-", "Runs after a copy."],
    ],
  },
  "code-block": {
    usage: `<CodeBlock
  filename="src/lib/firebase.ts"
  language="ts"
  code={source}
  lineNumbers
  highlight={[3, 4]}
/>`,
    props: [
      ["code", "string", "-", "The code."],
      ["filename / language", "string", "-", "Header text."],
      ["lineNumbers", "boolean", "false", "Numbers on the left."],
      ["highlight", "number[]", "[]", "Lines to mark, counting from 1."],
      ["plain", "boolean", "false", "No colors."],
    ],
  },
  terminal: {
    usage: `<Terminal
  title="~/code"
  lines={[
    { type: "command", text: "npx create-forgestack my-app" },
    { type: "prompt", text: "Project ID:", answer: "my-app" },
    { type: "output", text: "Done!", tone: "success" },
  ]}
/>`,
    props: [
      ["lines", "TerminalLine[]", "-", "command, prompt or output lines."],
      ["title", "string", '"~"', "Title bar text."],
      ["start", '"in-view" | "mount"', '"in-view"', "When to start typing."],
      ["typingSpeed / lineDelay", "number", "38 / 120", "Milliseconds."],
    ],
    notes: ["People who turn on reduced motion see the whole output at once."],
  },
  "status-pill": {
    usage: `<StatusPill status="live" />
<StatusPill status="failed" label="Payment failed" />`,
    props: [
      ["status", '"live" | "building" | "queued" | "failed" | "idle"', "-", "Color and dot."],
      ["label", "ReactNode", "the status", "Text inside."],
    ],
  },
  "stat-card": {
    usage: `<StatCard
  label="Monthly revenue"
  value="₹84,200"
  delta={12.4}
  deltaLabel="vs last month"
  trend={[12, 14, 13, 17, 21, 24]}
/>`,
    props: [
      ["label / value", "string / ReactNode", "-", "Name and number."],
      ["delta", "number", "-", "Change in percent."],
      ["invert", "boolean", "false", "Going down is good, like churn."],
      ["trend", "number[]", "-", "Sparkline values, oldest first."],
    ],
  },
  "password-input": {
    usage: `<PasswordInput name="password" meter autoComplete="new-password" />`,
    props: [
      ["meter", "boolean", "false", "Show the strength meter."],
      ["...input props", "InputHTMLAttributes", "-", "Everything an input takes, except type."],
    ],
    notes: ["passwordScore() is exported if you want the 0 to 4 score elsewhere."],
  },
  "empty-state": {
    usage: `<EmptyState
  icon={<FolderOpen />}
  title="No projects yet"
  description="Make your first one, it takes a few seconds."
  action={<FireButton>New project</FireButton>}
/>`,
    props: [
      ["icon", "ReactNode", "-", "Shown in a glowing tile."],
      ["title / description", "ReactNode", "-", "The message."],
      ["action", "ReactNode", "-", "Buttons under the text."],
    ],
  },
  "grid-paper": {
    usage: `<section className="relative">
  <GridPaper fade="bottom" className="text-foreground/5" />
  ...
</section>`,
    props: [
      ["cell", "number", "48", "Square size in pixels."],
      ["fade", '"bottom" | "top" | "center" | "none"', '"bottom"', "Where it fades out."],
    ],
    notes: ["The lines take the text color, so set it with a class like text-foreground/5."],
  },
};
