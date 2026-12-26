import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { Footer } from "@/components/layout/footer/Footer";
import { Header } from "@/components/layout/header/Header";
import { navigation } from "@/components/layout/header/navigation";
import { PageTransitions } from "@/components/layout/PageTransitions";
import { Preloader } from "@/components/layout/Preloader";
import { StructuredData } from "@/components/layout/StructuredData";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { site } from "@/content/site";
import { organization } from "@/lib/structured-data";
import "@/styles/globals.css";

// Four fixed weights from one file: text set at 450 is drawn at 500, as in the design
const outfit = localFont({
  src: [
    { path: "./fonts/outfit.woff2", weight: "400" },
    { path: "./fonts/outfit.woff2", weight: "500" },
    { path: "./fonts/outfit.woff2", weight: "600" },
    { path: "./fonts/outfit.woff2", weight: "700" },
  ],
  variable: "--font-outfit",
  display: "swap",
});

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  metadataBase: site.url ? new URL(site.url) : undefined,
  icons: { icon: site.icon, apple: site.touchIcon },
  robots: site.isSearchable ? undefined : { index: false, follow: false },
};

// Runs before anything is painted: skips the logo intro once it has played in this browser tab
const introOnce = `try{if(sessionStorage.getItem("intro-played"))document.documentElement.classList.add("is-preloader-seen");else sessionStorage.setItem("intro-played","1")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${outfit.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introOnce }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Preloader />
        <PageTransitions header={<Header items={navigation} />}>
          {children}
          <Footer />
        </PageTransitions>
        <WhatsAppButton />
        <StructuredData facts={[organization]} />
        <CookieConsent />
      </body>
    </html>
  );
}
