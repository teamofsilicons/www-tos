import { A } from "@solidjs/router";
import { Seo } from "~/components/seo";

export function NotFoundPage() {
  return (
    <main class="flex min-h-svh flex-col items-center justify-center gap-4 px-4">
      <Seo title="Not found" description="This page does not exist." robots="noindex" />
      <p class="text-caption text-text-muted">404</p>
      <h1 class="text-h1">This page went missing.</h1>
      <A href="/" class="text-label text-accent hover:underline">
        Back home
      </A>
    </main>
  );
}
