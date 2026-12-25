import { Bell, BookOpen, House, Lightbulb, Search } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { AdjacentNav } from "@/components/layout/AdjacentNav";
import { ArticleHeader } from "@/components/sections/resources/ArticleHeader";
import { RelatedArticles } from "@/components/sections/resources/RelatedArticles";
import { RichText } from "@/components/ui/RichText";
import { getArticle, getArticles, getNeighbours, type CategorySlug } from "@/lib/articles";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getArticles().map(({ slug }) => ({ slug }));

const TITLE_LIMIT = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) return {};
  const withName = `${article.title} | Slate`;
  const title = article.metaTitle ?? (withName.length <= TITLE_LIMIT ? withName : article.title);
  return pageMetadata(title, article.metaDescription ?? article.intro);
}

const icons = {
  insights: Search,
  tips: Lightbulb,
  "product-updates": Bell,
  company: House,
  "customer-stories": BookOpen,
  "rio-prompt-guide-ai-editing-tips": null,
} satisfies Record<CategorySlug, unknown>;

export default async function ArticlePage({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  const { accentColor, category, body } = article;
  const { prev, next } = getNeighbours(article);
  const Icon = icons[category];
  const tab = ({ slug, title }: { slug: string; title: string }) => ({
    href: `/resources/${slug}`,
    label: title,
    icon: Icon && <Icon strokeWidth={1.75} />,
  });
  // Quotes in customer stories take the customer's colour
  const callouts = accentColor && { "data-callout-accent": "", "data-callout-white": "", style: { "--accent-color": accentColor } as CSSProperties };

  return (
    <main>
      <div className="relative" data-adjacent-page="">
        <article className="container-sm pt-safe-header">
          <ArticleHeader article={article} />
          <div className="surface white enter-fade-up py-fluid-xl md:py-fluid-3xl" {...callouts}>
            <RichText blocks={body} className="st-columns" />
          </div>
        </article>
        <RelatedArticles article={article} />
      </div>
      <AdjacentNav prev={tab(prev)} next={tab(next)} />
    </main>
  );
}
