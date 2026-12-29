import type { NextConfig } from "next";

/* People also type teamofsilicon.com, teamsofsilicon.com or teamsofsilicons.com. Vercel forwards those
   three and their www. Every other name on them comes here: dm.teamofsilicon.com goes to
   dm.teamofsilicons.com. A new product needs its name in this list, and its docs.<name> also has to be
   added to the project at Vercel, three times, because the wildcards cover only one level. */
const misspelled = String.raw`(?:teamofsilicon|teamsofsilicon|teamsofsilicons)\.com`;

const names = [
  "accounts", "apps", "beetle", "briefcase", "browser", "calc", "commit", "connect", "contacts",
  "developers", "dm", "docs", "extend", "hook", "interfaces", "iris", "mode", "omni", "organizations",
  "payments", "peek", "present", "remind", "ring", "starter", "stream", "ting", "ui", "waveform", "write",
  "docs.briefcase", "docs.commit", "docs.dm", "docs.hook", "docs.remind", "docs.waveform",
];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      ...names.map((name) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: String.raw`${name.replace(".", "\\.")}\.${misspelled}` }],
        destination: `https://${name}.teamofsilicons.com/:path*`,
        permanent: true,
      })),
      {
        // Not for good: the name may belong to a product one day.
        source: "/:path*",
        has: [{ type: "host", value: String.raw`.+\.${misspelled}` }],
        destination: "https://www.teamofsilicons.com/",
        permanent: false,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // No other site may show this one in a frame. The second is for old browsers.
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
