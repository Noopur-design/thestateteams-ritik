import type { ReactNode } from "react";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { StructuredData } from "@/components/layout/StructuredData";
import { organization } from "@/lib/structured-data";

// Runs before anything is painted: skips the logo intro once it has played in this browser tab
const introOnce = `try{if(sessionStorage.getItem("intro-played"))document.documentElement.classList.add("is-preloader-seen");else sessionStorage.setItem("intro-played","1")}catch(e){}`;

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introOnce }} />
      <SiteChrome>{children}</SiteChrome>
      <StructuredData facts={[organization]} />
    </>
  );
}
