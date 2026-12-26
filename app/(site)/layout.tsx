import type { ReactNode } from "react";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { StructuredData } from "@/components/layout/StructuredData";
import { organization } from "@/lib/structured-data";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteChrome>{children}</SiteChrome>
      <StructuredData facts={[organization]} />
    </>
  );
}
