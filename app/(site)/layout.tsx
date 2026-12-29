import type { ReactNode } from "react";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { StructuredData } from "@/components/layout/StructuredData";
import { forEveryPage, getPublished, getSite } from "@/lib/server/site/published";
import { organization } from "@/lib/structured-data";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const site = await getSite();
  return (
    <>
      <SiteChrome saved={forEveryPage(await getPublished())}>{children}</SiteChrome>
      <StructuredData facts={[() => organization(site)]} />
    </>
  );
}
