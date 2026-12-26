import type { ComponentProps, ReactNode } from "react";
import { SiteProvider } from "@/components/cms/SiteProvider";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { Footer } from "@/components/layout/footer/Footer";
import { Header } from "@/components/layout/header/Header";
import { PageTransitions } from "@/components/layout/PageTransitions";
import { Preloader } from "@/components/layout/Preloader";
import { SiteBanner } from "@/components/layout/SiteBanner";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

// Runs before anything is painted: skips the logo intro once it has played in this browser tab
const introOnce = `try{if(sessionStorage.getItem("intro-played"))document.documentElement.classList.add("is-preloader-seen");else sessionStorage.setItem("intro-played","1")}catch(e){}`;

/** Everything around the content of a public page. The admin panel does without it. */
export const SiteChrome = ({ saved, children }: Pick<ComponentProps<typeof SiteProvider>, "saved"> & { children: ReactNode }) => (
  <>
    <script dangerouslySetInnerHTML={{ __html: introOnce }} />
    <SiteProvider saved={saved}>
      <Preloader />
      <PageTransitions header={<Header />}>
        {children}
        <Footer />
      </PageTransitions>
      <WhatsAppButton />
      <SiteBanner />
      <CookieConsent />
    </SiteProvider>
  </>
);
