# www-tos

Last updated: 2026-12-29

## What this is

The website at <https://www.teamofsilicons.com>: the home page, a "not found" page, and the chat with Weby, the guide who answers visitors' questions. It is a Next.js (App Router) app with React and Tailwind CSS v4, on the [Silicon UI](https://ui.teamofsilicons.com/) design foundation.

| Folder | What it holds |
|---|---|
| `src/app/` | the pages, the layout around them, and the API addresses |
| `src/components/` | the parts of the page: nav, hero, Weby's chat, the three cards |
| `src/fonts/` | the small cut of the Allo font that every visitor loads, made by `scripts/cut-font.py`, and its licence |
| `src/lib/weby-desk.ts` | the server code that carries questions to Weby |
| `public/` | files served as they are: images, `robots.txt`, sitemaps, `llms.txt` |
| `weby/` | Weby itself, which runs on another machine ([README](weby/README.md)) |

The design rules are in [AGENTS.md](AGENTS.md).

## How it works

**A page request.** Both pages are made during the build, so a visitor gets finished HTML. `src/app/layout.tsx` has the shell, font, metadata and nav, and `src/app/page.tsx` puts the hero, Weby and the cards in it. An address that does not exist gets `src/app/not-found.tsx` and a 404.

**A question to Weby.**

1. The hero's "Learn more from Weby" button, or a link to `/#weby`, opens the chat (`src/components/weby.tsx`). Before that it is not on the page.
2. The browser posts the question to `/api/weby`, with a random id for this tab and one for the question, so a retry is not asked twice.
3. `src/app/api/weby/route.ts` checks the length (1 to 500 characters) and the rate: 8 questions a minute for one visitor or one network address.
4. `src/lib/weby-desk.ts` signs in as the Silicon `si:weby-desk` and sends the question to `si:weby` over Silicon DM. The browser gets a ticket back: a signed note of which question it was and who asked.
5. The browser asks `/api/weby` for the answer every one to three seconds, for up to two minutes. The server checks the ticket, looks in DM for Weby's reply to that question, and returns it.

There is no OpenAPI file. The API addresses are:

| Address | What it does |
|---|---|
| `POST /api/weby` | takes `{visitor, question, key}`, sends the question, returns `{ticket}` |
| `GET /api/weby?visitor=…&ticket=…` | returns `{answers}`, an empty list until Weby has replied |
| `/api/notes` | design notes from Scootch, only under `npm run dev`; the live site answers 404 |

## Run and test

Needs Node 22.12 or newer.

```sh
npm ci
npm run dev        # http://localhost:3000
npm run typecheck
npm run build
npm test           # after a build: starts the built site and checks it
npm start          # serves the build on http://localhost:3000
```

`npm test` checks the pages and the two API routes without calling any other service. GitHub runs the typecheck, the build and the test on every pull request and on `main`.

Every push to `main` goes live: Vercel builds it and puts it in production by itself, without waiting for those tests.

Without `WEBY_DESK_STK` the site works, but Weby says it can't reach its desk.

## Settings and addresses

| Setting | What it does |
|---|---|
| `WEBY_DESK_STK` | the secret key `si:weby-desk` signs in with. It goes in `.env.local` on your machine and in Vercel's environment variables, never in the repo |
| `WEBY_DESK_ID`, `WEBY_ID` | the two Silicons, `si:weby-desk` and `si:weby` by default |
| `WEBY_ACCOUNTS_URL`, `WEBY_DM_URL` | where Silicon Accounts and DM are, the live ones by default |

The Accounts and DM addresses are at the top of `src/lib/weby-desk.ts`. The site's own address is in `src/app/layout.tsx`, and in `robots.txt`, `llms.txt` and the sitemaps in `public/`. Links to the products are in `src/components/nav.tsx`.

## Where data is kept

There is no database.

- **Browser:** the tab's visitor id, in session storage as `weby:visitor`. The messages are only in the open page, so a reload clears them from the screen, but Weby still knows the conversation.
- **Site server:** the DM sign-in and the question counts, in memory only. Each running copy has its own, and they are gone when it stops. Tickets are not stored: they are signed with a key made from `WEBY_DESK_STK`, so changing that key ends the open ones.
- **DM:** the questions and answers, all in one conversation between the two Silicons.
- **Your machine:** Scootch's notes, in `.notes/notes.json`, which Git ignores.

## Things that surprise people

- Tailwind also reads the Markdown files in this repo. A word in a README that is the name of a Tailwind class adds a rule to the site's CSS, so build before and after editing one and compare the CSS file in `.next/static/`.
- A merge does not update Weby. Its folder is not part of the site's build, and its machine is updated by hand.
- The Scootch inspector is switched off, also under `npm run dev`: see `ENABLED` in `src/components/dev-inspector.tsx`.
- `npm run dev` changes `next-env.d.ts`. Leave that out of your commit.
