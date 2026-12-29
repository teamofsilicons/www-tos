import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { DevInspector } from "@/components/dev-inspector";
import { Nav } from "@/components/nav";
import "@/styles.css";

/**
 * Allo, in two files. Every visitor gets the small one, cut down by scripts/cut-font.py to Latin
 * letters, weights 400 to 700 and the foundation's one roundness (ROND 20); automatic optical
 * sizing still applies. The browser fetches the full one (~950 kB) only when a page shows a
 * character that just this one has: the ranges below, which the script prints. styles.css joins
 * the two into --font-allo, which the foundation reads for --font-display and --font-body.
 */
const alloLatin = localFont({
  src: "../fonts/AlloLatin.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-allo-latin",
  // The full font's fallback comes after both.
  adjustFontFallback: false,
});

const alloFull = localFont({
  src: "../../node_modules/allo-font/fonts/webfonts/AlloVariable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-allo-full",
  preload: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+100-130, U+132-148, U+14A-151, U+154-17F, U+192, U+1A0-1A1, U+1AF-1B0, U+218-21B, U+237, U+251, U+254, U+259, U+26A, U+283, U+28A, U+292, U+2BC, U+2C4-2C5, U+2C8, U+2CC, U+2D0, U+2DD, U+2E2, U+2EE, U+300-304, U+306-30A, U+30C, U+31B, U+323, U+327-328, U+3B8, U+400-45F, U+490-491, U+58F, U+60B, U+9F3, U+E3F, U+17DB, U+1D43, U+1D49, U+1D52, U+1D58, U+1E24-1E25, U+1E36-1E37, U+1E80-1E85, U+1E9E, U+1EA0-1EF9, U+2002-2003, U+2007-200B, U+202F, U+2032-2033, U+2044, U+2070, U+2074-2079, U+2080-2089, U+20A1, U+20A6, U+20A9-20AB, U+20AD-20AE, U+20B1-20B2, U+20B4-20B5, U+20B8-20BA, U+20BC-20C0, U+2103, U+2109, U+2116, U+2153-2154, U+215B-215E, U+2194-2199, U+21A9, U+21B5, U+21BA-21BB, U+21D0, U+21D2, U+21D4, U+21E5, U+21E7, U+221E, U+2248, U+2260, U+2264-2265, U+22EF, U+2303-2304, U+2315, U+2318, U+2325-2326, U+232B, U+238B, U+23CE, U+2423, U+25A0-25A1, U+25B2, U+25B4, U+25B6, U+25B8, U+25BC, U+25BE, U+25C0, U+25C2, U+25C6, U+25CB, U+25CF, U+2605, U+2665, U+26A0, U+2713, U+2715, U+2717, U+276E-276F",
    },
  ],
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
    <html lang="en" className={`${alloLatin.variable} ${alloFull.variable} h-full antialiased`}>
      <body className="min-h-full bg-background text-foreground">
        <Nav />
        {children}
        {/* Design inspector, development only. See the component for why it is gated. */}
        <DevInspector />
      </body>
    </html>
  );
}
