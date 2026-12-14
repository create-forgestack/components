# ForgeStack parts

Copy-and-paste components for [ForgeStack](https://github.com/tmonga2208/create-forgestack) apps (Next.js 16, Firebase, Tailwind 4), served as a [shadcn registry](https://ui.shadcn.com/docs/registry). This repo is both the registry and the preview site.

## Use a part

```bash
npx shadcn@latest add https://<site>/r/auth-card.json
```

Or add the registry once to `components.json`:

```json
{ "registries": { "@forgestack": "https://<site>/r/{name}.json" } }
```

and run `npx shadcn@latest add @forgestack/auth-card`.

Firebase parts import `auth`, `db` and `storage` from `@/lib/firebase` (every ForgeStack app has it) and load Firebase only when used. Each one also takes its own handlers, so previews and tests never touch Firebase.

## The parts

| Group | Parts |
| --- | --- |
| Firebase blocks | auth-card, auth-gate, upload-dropzone, waitlist-form, live-list, user-menu |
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
