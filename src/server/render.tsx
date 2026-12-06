import { generateHydrationScript, getAssets, renderToString } from "solid-js/web";
import { App } from "~/app";

/** Renders the app for a URL. Returns the head tags and the markup for `#app`. */
export function render(url: string) {
  const html = renderToString(() => <App url={url} />);
  return { head: getAssets() + generateHydrationScript(), html };
}
