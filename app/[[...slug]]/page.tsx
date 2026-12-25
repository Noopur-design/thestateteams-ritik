import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SitePage } from "@/components/SitePage";
import { pages, pathOf } from "@/lib/site";

type Props = { params: Promise<{ slug?: string[] }> };

// Pages are rendered when opened. Prebuilding all 526 works too, but makes a 1 GB build folder.
export const dynamic = "force-dynamic";

const find = (slug?: string[]) => {
  const path = pathOf(slug);
  return path === "/404" ? undefined : pages()[path];
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = find((await params).slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    // This is a copy, so keep it out of search engines
    robots: { index: false, follow: false },
    openGraph: { title: page.title, description: page.description, siteName: "Slate", type: "website" },
  };
}

export default async function Page({ params }: Props) {
  const page = find((await params).slug);
  if (!page) notFound();
  return <SitePage page={page} />;
}
