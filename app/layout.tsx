import type { ReactNode } from "react";
import type { Viewport } from "next";
import { read } from "@/lib/site";

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

// Skip the logo intro once it has played in this tab
const introOnce = `try{if(sessionStorage.getItem("intro-played"))document.documentElement.classList.add("is-preloader-seen");else sessionStorage.setItem("intro-played","1")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="antialiased" data-consent-cookie="cc_cookie" data-consent-slate="slate_consent" data-consent-regime="opt-out" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: "@layer theme, base, components, utilities;" }} />
        <style dangerouslySetInnerHTML={{ __html: "html.is-preloader-seen c-preloader{display:none}" }} />
        <script dangerouslySetInnerHTML={{ __html: introOnce }} />
        <style dangerouslySetInnerHTML={{ __html: read("fonts.css") }} />
        <link rel="preload" as="font" type="font/woff2" href="/_astro/fonts/14701263b3cb1ab6.woff2" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/_astro/rootSiteQuery.wfo8qx63.css" />
      </head>
      <body className="flex min-h-dvh flex-col" suppressHydrationWarning>
        {children}
        <script type="module" src="/_astro/Layout.astro_astro_type_script_index_0_lang.DGp4tl99.js" />
        <script type="module" src="/_astro/Layout.astro_astro_type_script_index_1_lang.jGG7VrvM.js" />
      </body>
    </html>
  );
}
