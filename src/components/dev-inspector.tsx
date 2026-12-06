"use client";

import dynamic from "next/dynamic";

/**
 * Scootch, the design inspector, loaded in development only.
 *
 * Scootch's README says a production build leaves it out entirely. Measured on this project,
 * a plain `import Scootch from "scootch"` in the root layout instead added ~249 kB to the
 * production JS the home page loads (852 kB → 603 kB with it removed): its icon system,
 * scootch/dist/system/icons.js, lands in a chunk the prerendered page references.
 *
 * Gating the dynamic import on NODE_ENV, which is inlined at build time, puts the import()
 * in a dead branch so the production build drops it. Re-measure if this is ever changed:
 *   grep -l scootch .next/static/chunks/*.js
 */
/** Turned off for now. Set back to true to bring the inspector back in `npm run dev`. */
const ENABLED = false;

const Scootch =
  ENABLED && process.env.NODE_ENV === "development"
    ? dynamic(() => import("scootch"), { ssr: false })
    : null;

export function DevInspector() {
  if (!Scootch) return null;
  return <Scootch />;
}
