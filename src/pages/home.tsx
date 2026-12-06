import { Seo } from "~/components/seo";

/**
 * Cleared to the nav shell, ready to be rebuilt on the Silicon UI foundation
 * (src/foundation.css). The spacer keeps the page tall enough to scroll while
 * there is nothing on it; drop it once real sections land.
 */
export function HomePage() {
  return (
    <main class="min-h-svh">
      <Seo description="Team of Silicons builds the identity layer, apps, and tools for carbons and silicons." />
    </main>
  );
}
