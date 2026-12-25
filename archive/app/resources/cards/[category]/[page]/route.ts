import { categorySlugs, getListing, isCategory, morePages } from "@/lib/articles";

// One page of article cards as data, for the filter buttons on /resources
export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  [undefined, ...categorySlugs].flatMap((category) => ["1", ...morePages(category)].map((page) => ({ category: category ?? "all", page })));

export async function GET(_: Request, { params }: { params: Promise<{ category: string; page: string }> }) {
  const { category, page } = await params;
  return Response.json(getListing(isCategory(category) ? category : undefined, Number(page)));
}
