import { SplitLines } from "@/components/ui/SplitLines";
import { categories, categorySlugs, getArticle, getListing, type CategorySlug } from "@/lib/articles";
import { FeaturedArticle } from "./FeaturedArticle";
import { MoreResources } from "./MoreResources";
import { ResourcesListing } from "./ResourcesListing";

const FEATURED = "what-s-new-in-slate-sept-updates";

/** The list of articles: all of them, or one category */
export function ResourcesPage({ category, page }: { category?: CategorySlug; page: number }) {
  const { title, description } = category
    ? categories[category]
    : { title: "Resources", description: "Articles, guides, and product updates from the Slate team." };
  const featured = !category && page === 1 && getArticle(FEATURED);
  const filters = categorySlugs.map((slug) => ({ slug, title: categories[slug].title }));
  if (category) filters.sort((a, b) => a.title.localeCompare(b.title));

  return (
    <main>
      <section className="container-sm pt-safe-header">
        <header className="mb-fluid-2xl text-center">
          <SplitLines>
            <h1 className="heading-2xl text-forest-500">{title}</h1>
          </SplitLines>
          <p className="heading-xs enter-fade mx-auto mt-fluid-xs max-w-[40ch] text-center text-forest-300">{description}</p>
        </header>
      </section>
      {featured && <FeaturedArticle article={featured} />}
      <section className="container-sm mt-fluid-xl">
        <ResourcesListing initial={getListing(category, page)} filters={filters} inPlace={!category} />
      </section>
      <MoreResources />
    </main>
  );
}
