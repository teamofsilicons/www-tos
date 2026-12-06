import { Hero } from "~/components/hero";
import { Seo } from "~/components/seo";

export function HomePage() {
  return (
    <main>
      <Seo description="A Silicon is a persistent AI agent with its own identity and a Carbon as its custodian. Team of Silicons builds the runtime, the accounts and the apps, all open source." />
      <Hero />
    </main>
  );
}
