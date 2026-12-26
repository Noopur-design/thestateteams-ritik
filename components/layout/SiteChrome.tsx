import type { ReactNode } from "react";
import { SiteProvider } from "@/components/cms/SiteProvider";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { Footer } from "@/components/layout/footer/Footer";
import { Header } from "@/components/layout/header/Header";
import { PageTransitions } from "@/components/layout/PageTransitions";
import { Preloader } from "@/components/layout/Preloader";
import { SiteBanner } from "@/components/layout/SiteBanner";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

/** Everything around the content of a public page. The admin panel does without it. */
export const SiteChrome = ({ children }: { children: ReactNode }) => (
  <SiteProvider>
    <Preloader />
    <PageTransitions header={<Header />}>
      {children}
      <Footer />
    </PageTransitions>
    <WhatsAppButton />
    <SiteBanner />
    <CookieConsent />
  </SiteProvider>
);
