import { Button } from "@/components/ui/Button";
import { getRelated, toCard, type Article } from "@/lib/articles";
import { ArticleCard } from "./ArticleCard";

export const RelatedArticles = ({ article }: { article: Article }) => (
  <div data-adjacent-hide-when="">
    <section className="container-sm my-fluid-2xl">
      <div className="mb-fluid-xl flex flex-wrap items-center justify-between gap-fluid-sm">
        <h2 className="heading-md text-forest-500">Related articles</h2>
        <Button href={`/resources/category/${article.category}`} variant="white">
          See all
        </Button>
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-gutter p-0 sm:grid-cols-2 lg:grid-cols-3">
        {getRelated(article).map((related) => (
          <li key={related.slug}>
            <ArticleCard article={toCard(related)} />
          </li>
        ))}
      </ul>
    </section>
  </div>
);
