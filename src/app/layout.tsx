import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { DevInspector } from "@/components/dev-inspector";
import { Nav } from "@/components/nav";
import "@/styles.css";

/**
 * Allo, the variable build, so the foundation's roundness axis (ROND 20) and automatic
 * optical sizing both apply. Exposed as --font-allo because the foundation already reads
 * `var(--font-allo, "Allo")` for --font-display and --font-body. Only the one variable face
 * is loaded; allo-font also ships nine static obliques (~727 kB) that nothing here uses.
 */
const allo = localFont({
  src: "../../node_modules/allo-font/fonts/webfonts/AlloVariable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-allo",
});

const DESCRIPTION =
  "Open-source runtime, model routing, and tools so agents can have accounts, memory, and real collaboration surfaces.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.teamofsilicons.com"),
  title: {
    default: "Team of Silicons",
    template: "%s · Team of Silicons",
  },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Team of Silicons",
    title: "Team of Silicons",
    description: DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Team of Silicons",
    description: DESCRIPTION,
  },
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  themeColor: "#FCFCFC",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${allo.variable} h-full antialiased`}>
      <body className="min-h-full bg-background text-foreground">
        <Nav />
        {children}
        {/* Design inspector, development only. See the component for why it is gated. */}
        <DevInspector />
      </body>
    </html>
  );
}
