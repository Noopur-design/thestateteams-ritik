import path from "node:path";
import type { NextConfig } from "next";
import { securityHeaders } from "./lib/security-headers";

// Addresses that people may try or remember, and the pages they lead to
const moved: [string, string][] = [
  ["/contact", "/get-in-touch"],
  ["/work", "/portfolio"],
  ["/about-us", "/about"],
  ["/blogs/:path*", "/blog"],
  ["/faqs", "/faq"],
  ["/privacy-policy", "/privacy"],
  ["/terms-and-conditions", "/terms"],
  ["/refund", "/refund-policy"],
  ["/cancellation-policy", "/refund-policy"],
  ["/products/:path*", "/services"],
  ["/solutions/:path*", "/services"],
];

const config: NextConfig = {
  // Another folder lets two servers run from one checkout, e.g. one with and one without a database
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Only the files that the server needs, for the Dockerfile
  output: process.env.DOCKER ? "standalone" : undefined,
  // That image knows no database while it is built. A page that is older than this is made anew before anybody sees it.
  expireTime: process.env.DOCKER ? 301 : undefined,
  // What passes proxy.ts is kept in memory first, whoever sends it. No route behind it takes more than 64 KB.
  experimental: { proxyClientMaxBodySize: "100kb" },
  devIndicators: false,
  poweredByHeader: false,
  turbopack: {
    root: path.resolve("."),
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } },
  },
  images: {
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/assets/**", search: "" },
    ],
    qualities: [75, 85],
    formats: ["image/webp"],
  },
  outputFileTracingRoot: path.resolve("."),
  async headers() {
    return [
      { source: "/:path*", headers: Object.entries(securityHeaders).map(([key, value]) => ({ key, value })) },
      // A changed file gets a new name, see README.md
      { source: "/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
  async redirects() {
    return moved.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default config;
