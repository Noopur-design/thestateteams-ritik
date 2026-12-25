import path from "node:path";
import type { NextConfig } from "next";

// Old addresses that slateteams.com itself forwards to current pages
const moved: [string, string][] = [
  ["/about", "/"],
  ["/blog", "/resources"],
  ["/demo", "/get-in-touch"],
  ["/new", "/whats-new"],
  ["/new-feature-psd-templates", "/resources/new-slate-feature-psd-templates"],
  ["/customer/how-the-houston-rockets-accomplished-their-brand-mission-using-slate", "/resources/how-the-houston-rockets-accomplished-their-brand-mission-on-social-using-slate"],
  ["/customer/:slug", "/customers"],
  ["/help-center/:slug*", "/"],
  ["/events/:slug", "/events"],
  ["/on-demand-events/:slug", "/events"],
  ["/features/brand-hub", "/products/brand-hub"],
  ["/features/captions", "/products/captions"],
  ["/features/integrations", "/products/media-hub"],
  ["/features/templates", "/products/branded-templates"],
  ["/features/shortcuts", "/solutions/podcast-interview-webinar-clips"],
  ["/features/:slug", "/products/creation-studio"],
  ["/the-internship-chronicles-finding-and-securing-an-internship", "/resources/the-internship-chronicles-finding-and-securing-tech-internships"],
  ["/why-slate/slate-for-sports", "/solutions/sports"],
];

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  turbopack: {
    root: path.resolve("."),
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } },
  },
  images: {
    localPatterns: [{ pathname: "/images/**", search: "" }],
    qualities: [75, 85],
    formats: ["image/webp"],
  },
  outputFileTracingRoot: path.resolve("."),
  async redirects() {
    return moved.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default config;
