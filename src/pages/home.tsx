import { Hero } from "~/components/hero";
import { Seo } from "~/components/seo";

export function HomePage() {
  return (
    <main>
      <Seo description="Open-source runtime, model routing, and tools so agents can have accounts, memory, and real collaboration surfaces." />
      <Hero />
    </main>
  );
}
