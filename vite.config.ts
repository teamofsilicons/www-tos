import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig(({ command, isSsrBuild }) => ({
  plugins: [solid({ ssr: true }), tailwindcss()],
  resolve: {
    alias: { "~": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  // public/ belongs to the client build; the server build only needs code.
  build: { copyPublicDir: !isSsrBuild },
  ssr: {
    // The production server build is bundled so scripts/prerender.js can import it on its
    // own. In dev, bundle the Solid libraries so they resolve to the same server build of
    // solid-js as the app code.
    noExternal: command === "build" ? true : ["@solidjs/router", "@solidjs/meta"],
  },
}));
