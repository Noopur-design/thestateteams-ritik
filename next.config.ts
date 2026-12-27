import path from "node:path";
import type { NextConfig } from "next";

// Addresses that people may try or remember, and the pages they lead to
const moved: [string, string][] = [
  ["/contact", "/get-in-touch"],
  ["/work", "/portfolio"],
  ["/products/:path*", "/services"],
  ["/solutions/:path*", "/services"],
];

const config: NextConfig = {
  // Another folder lets two servers run from one checkout, e.g. one with and one without a database
  distDir: process.env.NEXT_DIST_DIR || ".next",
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
  async redirects() {
    return moved.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default config;
