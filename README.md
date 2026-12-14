# ForgeStack parts

Components for apps made with [create-forgestack](https://github.com/tmonga2208/create-forgestack) (Next.js 16, Firebase, Tailwind 4), served as a [shadcn registry](https://ui.shadcn.com/docs/registry). This repo is both the registry and the preview site.

Start with the template:

```bash
npx create-forgestack my-app
```

## Use a part

```bash
npx shadcn@latest add https://forgestack-components.vercel.app/r/auth-card.json
```

Or add the registry once to `components.json`:

```json
{ "registries": { "@forgestack": "https://forgestack-components.vercel.app/r/{name}.json" } }
```

and run `npx shadcn@latest add @forgestack/auth-card`.

The parts don't ship their own Firebase setup, auth or UI. They import what the template already has:

| Template file | Used by |
| --- | --- |
| `src/hooks/useAuth` | auth-card, user-menu |
| `src/hooks/useDB` | auth-card, waitlist-form, live-list |
| `src/hooks/useStorage`, `src/hooks/useImageKit` | upload-dropzone, profile-card |
| `src/hooks/useRealtimeDB` | live-list, presence-avatars |
| `src/context/usercontext` | auth-card, auth-gate, user-menu, comments, profile-card, poll-card, notification-bell, presence-avatars, reaction-bar, review-card |
| `src/components/ui` | auth-card, user-menu, comments, profile-card, notification-bell, review-card |

Each Firebase part still takes its own handlers, for tests or an API route. The preview site runs copies of those template files (see `hooks/README.md`).

## The parts

| Group | Parts |
| --- | --- |
| Firebase blocks | auth-card, auth-gate, upload-dropzone, waitlist-form, live-list, user-menu, comments, profile-card, poll-card, notification-bell, presence-avatars, reaction-bar, activity-feed, review-card |
| Primitives | fire-button, keycap, copy-button, code-block, terminal, status-pill, stat-card, password-input, empty-state, grid-paper |
| Sections | pricing-table, dashboard-shell |

## Work on it

```bash
npm install
npm run dev        # preview site on localhost:3000
npm run build      # builds public/r/*.json, public/llms.txt, then the site
```

- Part source: `registry/forgestack/<name>/<name>.tsx`
- Registry list: `scripts/make-registry.mjs` writes `registry.json` (run it after adding a part)
- Preview demos: `demos/`, usage and props: `lib/docs.ts`

Set `NEXT_PUBLIC_SITE_URL` to the production URL so install commands point at it (on Vercel the production domain is used automatically).

MIT licensed.
