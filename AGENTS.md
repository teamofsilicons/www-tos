# www-tos

Marketing site for Team of Silicons, built with Next.js (App Router) + React + Tailwind CSS v4.

It stands on the Silicon UI foundation. There are two pages: the home page (nav, hero, Weby's
chat, three cards) and a 404.

- `src/app/` is the App Router: `layout.tsx` (html shell, fonts, metadata, the nav),
  `page.tsx` (home), `not-found.tsx` (404). A new page is a folder with a `page.tsx`.
- Components live in `src/components/`. `@/*` maps to `src/*`.
- Metadata comes from the App Router `metadata` export, not a component. `metadataBase` is
  set in the layout, so `alternates.canonical` and OG urls can be relative.
- `npm run build` is `next build`. The home page and the 404 are static; the two API routes,
  `/api/weby` and `/api/notes`, run on request. `npm run dev` serves on :3000.
- Deployed on Vercel, which detects Next.js on its own. Every push to `main` goes live.
  `next.config.ts` forwards the misspelled domains and sets the security headers.
- `public/llms.txt` tells AI assistants what the products are. A product in the menu belongs there
  too; `npm test` checks that.
- `next lint` was removed in Next 16 and no ESLint is configured, so there is no lint script.
- When you change code in a folder, update its README and its Last updated date.

This was a SolidJS + Vite site until the Next.js migration, and `main` is Next.js now. Git
history has the Solid versions of the nav, hero and the products and writings pages.

## Design foundation

- `src/foundation.css` is the Silicon UI token layer, vendored verbatim from
  <https://ui.teamofsilicons.com/r/silicon-foundation.json>. Do not edit it by hand; the
  header in the file has the refresh command.
- It defines colour roles (light and dark), the text roles (`--display`, `--h1` … `--hint`)
  as `font` shorthands, space/radius/control scales, squircle corners, motion and focus.
  It is **compact by default**; `data-density="comfortable"` on an element steps it up.
- Silicon UI is a React + shadcn library, so its actual components are now installable:
  `npx shadcn@latest add @silicon-ui/<id>`. Prefer them over hand-rolled UI.
- Type is Allo, loaded by `next/font/local` in the layout and joined into `--font-allo` in
  `src/styles.css`, which is exactly what the foundation reads (`var(--font-allo, "Allo")`).
  Visitors get `src/fonts/AlloLatin.woff2` (112 kB): Latin letters, weights 400 to 700, ROND 20.
  The full face (947 kB) is fetched only for other letters. `scripts/cut-font.py` makes the
  small one; run it again when you need another weight or roundness, or update `allo-font`.
- `src/styles.css` maps **only colour roles** into Tailwind's theme, because Tailwind's colour
  namespace (`--color-*`) is the one the foundation does not use. The foundation's `--text-*`,
  `--radius-*`, `--shadow-*`, `--ease-*` and `--font-*` tokens collide with Tailwind's own
  namespaces, so they are exposed as plain classes (`.rounded-container`, `.shadow-raised`,
  `.text-h1`, `.text-label`, …) instead. Mapping them through `@theme` emits
  self-referencing custom properties that only resolve by import order — don't reintroduce that.
- Use the role classes and tokens rather than raw hex or Tailwind's default scales, so the
  dark theme and the density and corner switches keep working.
- The nav's own CSS predates the foundation and still uses `--ink` (mapped to `--primary`,
  the same #181818) and Tailwind defaults in places. It is kept as designed on purpose.

## Design review with Scootch

[Scootch](https://www.scootch.dev/) is wired in as a dev-only inspector: click an element in
`npm run dev` to inspect or adjust it, and leave notes pinned to elements. Notes are saved to
`.notes/notes.json` by `src/app/api/notes/route.ts` (dev only; it answers 404 in production)
and are gitignored.

**When the user says `sc`:** read `.notes/notes.json`, act on every open note, then mark each
one resolved with a one-line reply.

Scootch is loaded through `src/components/dev-inspector.tsx`, not imported directly in the
layout. Its README says a production build excludes it, but a static import measurably added
~249 kB to the home page's production JS, so the import is gated on `NODE_ENV`. Read the
comment in that file before changing it, and re-measure if you do.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
