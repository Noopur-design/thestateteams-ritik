"use client";

import { useText, useVideoAt } from "@/components/cms/SiteProvider";
import { ClipRow } from "@/components/sections/ClipRow";
import { PageTop } from "@/components/sections/PageTop";
import { Portfolio } from "@/components/sections/portfolio/Portfolio";

export function PortfolioPage() {
  const text = useText();
  return (
    <main>
      <PageTop title={text("portfolio.top.title")} text={text("portfolio.top.text")} video={useVideoAt()("portfolio.top")} />
      <section className="container-sm mt-fluid-xl mb-section">
        <h2 className="sr-only">All clips</h2>
        <Portfolio />
      </section>
      <ClipRow page="portfolio" />
    </main>
  );
}
