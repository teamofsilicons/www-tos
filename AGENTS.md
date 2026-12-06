# www-tos

Marketing site for Team of Silicons, built with SolidJS + Vite + Tailwind CSS v4.

The site was cleared back to the nav on the `compact` branch and is being rebuilt on the
Silicon UI foundation. Only the home page and a 404 exist right now.

- `src/app.tsx` holds the router and the list of prerendered `routes`. A new page needs a route
  there and a component in `src/pages/`.
- `npm run build` does a client build, an SSR build of `src/entry-server.tsx`,
  `scripts/prerender.js` to write static HTML for every route into `dist/`, then
  `scripts/build-vercel.js` to write `.vercel/output` (Build Output API v3). The client
  hydrates that markup, so components must render the same thing on the server and in the
  browser: keep `window`/`document` access inside `onMount`.
- Every route is static. There are no serverless functions.

## Design foundation

- `src/foundation.css` is the Silicon UI token layer, vendored verbatim from
  <https://ui.teamofsilicons.com/r/silicon-foundation.json>. Do not edit it by hand; the
  header in the file has the refresh command. Upstream is React + CSS modules, so only the
  tokens are used here.
- It defines colour roles (light and dark), the text roles (`--display`, `--h1` … `--hint`)
  as `font` shorthands, space/radius/control scales, squircle corners, motion and focus.
  It is **compact by default**; `data-density="comfortable"` on an element steps it up.
- Type comes from Allo (`allo-font`), the variable build, so the foundation's roundness axis
  (`--font-roundness`, ROND 20) and automatic optical sizing both apply. `src/styles.css`
  declares the one variable face rather than importing `allo-font/allo.css`, which would also
  pull in nine unused static obliques (~727 kB).
- `src/styles.css` maps **only colour roles** into Tailwind's theme, because Tailwind's colour
  namespace (`--color-*`) is the one the foundation does not use. The foundation's `--text-*`,
  `--radius-*`, `--shadow-*`, `--ease-*` and `--font-*` tokens collide with Tailwind's own
  namespaces, so they are exposed as plain classes (`.rounded-container`, `.shadow-raised`,
  `.text-h1`, `.text-label`, …) instead. Mapping them through `@theme` emits
  self-referencing custom properties that only resolve by import order — don't reintroduce that.
- Use the role classes and tokens rather than raw hex or Tailwind's default scales, so the
  dark theme and the density and corner switches keep working.
