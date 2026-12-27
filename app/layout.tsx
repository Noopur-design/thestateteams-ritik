import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import "@/styles/globals.css";

// Four fixed weights from one file: text set at 450 is drawn at 500, as in the design
const outfit = localFont({
  src: [
    { path: "../public/assets/brand/outfit.woff2", weight: "400" },
    { path: "../public/assets/brand/outfit.woff2", weight: "500" },
    { path: "../public/assets/brand/outfit.woff2", weight: "600" },
    { path: "../public/assets/brand/outfit.woff2", weight: "700" },
  ],
  variable: "--font-outfit",
  display: "swap",
});

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  metadataBase: site.url ? new URL(site.url) : undefined,
  icons: { icon: site.icon, apple: site.touchIcon },
  // Pages of the site say themselves whether they may be found, see lib/metadata.ts
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${outfit.variable} antialiased`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
