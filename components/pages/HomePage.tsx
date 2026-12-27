"use client";

import { Fragment, type ReactNode } from "react";
import { useIsShown, useSite, useText } from "@/components/cms/SiteProvider";
import { ClipRow } from "@/components/sections/ClipRow";
import { EditingStyles } from "@/components/sections/EditingStyles";
import { Hero } from "@/components/sections/home/Hero";
import { Process } from "@/components/sections/home/Process";
import { ServiceTiles } from "@/components/sections/home/ServiceTiles";
import { WhyClipping } from "@/components/sections/home/WhyClipping";
import { Included } from "@/components/sections/pricing/Included";
import { PricingExplorer } from "@/components/sections/pricing/PricingExplorer";
import { Questions } from "@/components/sections/Questions";
import { ReviewsCarousel } from "@/components/sections/ReviewsCarousel";
import { withCaption } from "@/components/ui/withCaption";

/** The sections of the home page under the top, by their id in lib/cms/sections.ts */
const parts: Record<string, () => ReactNode> = {
  "home.why": () => <WhyClipping />,
  "home.services": () => <ServiceTiles />,
  "home.process": () => <Process />,
  "home.styles": () => <EditingStyles />,
  "home.pricing": () => <Prices />,
  "home.included": () => <Included />,
  "home.reviews": () => <ReviewsCarousel />,
  "home.row": () => <ClipRow page="home" />,
  "home.questions": () => <HomeQuestions />,
};

export function HomePage() {
  const { homeOrder } = useSite();
  const isShown = useIsShown();
  return (
    <main>
      <Hero />
      {homeOrder.filter(isShown).map((id) => (
        <Fragment key={id}>{parts[id]?.()}</Fragment>
      ))}
    </main>
  );
}

function Prices() {
  const text = useText();
  return (
    <section id="pricing" className="container-sm mt-section">
      <PricingExplorer>
        <h2 className="heading-title max-w-[17ch] text-balance">{withCaption(text("home.pricing.title"))}</h2>
      </PricingExplorer>
    </section>
  );
}

const HomeQuestions = () => <Questions title={useText()("home.questions.title")} items={useSite().questions.home} />;
