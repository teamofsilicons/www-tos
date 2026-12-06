// Writes the Vercel Build Output API (v3) directory after `vite build` and the prerender:
//
//   .vercel/output/config.json   routes: cache headers, then the filesystem, then the 404
//   .vercel/output/static/       everything in dist/ (prerendered pages, assets)
//
// Vercel uses this directory as is when the build command produces it. Every route is
// static now, so there are no functions.
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, ".vercel", "output");
const serverDir = join(root, "dist-server");

const config = {
  version: 3,
  routes: [
    {
      src: "^/sw\\.js$",
      headers: { "Cache-Control": "no-cache, no-store, must-revalidate" },
      continue: true,
    },
    {
      src: "^/assets/(.*)$",
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
      continue: true,
    },
    { handle: "filesystem" },
    { src: "^/.*$", dest: "/404.html", status: 404 },
  ],
};

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

await cp(join(root, "dist"), join(output, "static"), { recursive: true });
await writeFile(join(output, "config.json"), `${JSON.stringify(config, null, 2)}\n`);

await rm(serverDir, { recursive: true, force: true });
console.log(`wrote ${output}`);
