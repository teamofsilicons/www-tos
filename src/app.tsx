import { MetaProvider } from "@solidjs/meta";
import { Route, Router, type RouteSectionProps } from "@solidjs/router";
import { Nav } from "~/components/nav";
import { HomePage } from "~/pages/home";
import { NotFoundPage } from "~/pages/not-found";

/** Routes prerendered to static HTML at build time. */
export const routes = ["/"];

function Layout(props: RouteSectionProps) {
  return (
    <>
      <Nav />
      {props.children}
    </>
  );
}

export function App(props: { url?: string }) {
  return (
    <MetaProvider>
      <Router url={props.url} root={Layout}>
        <Route path="/" component={HomePage} />
        <Route path="*404" component={NotFoundPage} />
      </Router>
    </MetaProvider>
  );
}
