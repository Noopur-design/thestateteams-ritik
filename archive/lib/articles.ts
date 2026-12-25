import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import authors from "@/content/authors.json";
import type { ArticleListing } from "./article-listing";
import { getImage } from "./images";
import { pageMetadata } from "./metadata";
import type { Block } from "./rich-text";
import type { ArticleCardData, VideoData } from "./types";

type Picture = { file: string; alt?: string };

/** One file in content/articles. The file name is the address of the page. */
type ArticleFile = {
  title: string;
  intro: string;
  category: CategorySlug;
  publishedAt: string;
  /** Which comes first when several were published at the same moment */
  order?: number;
  /** A key of content/authors.json */
  author?: keyof typeof authors;
  /** The customer a story is about */
  brand?: { name: string; industry?: string; logo: Picture };
  /** Background of the top of a customer story */
  accentColor?: string;
  /** Large picture at the top, also used on the cards */
  image?: Picture;
  /** Shown at the top instead of the picture */
  video?: VideoData;
  cardImage?: Picture;
  /** For the browser tab and search results, when different from the title and intro */
  metaTitle?: string;
  metaDescription?: string;
  body: Block[];
};

export type Article = ArticleFile & { slug: string };

/** In the order of the filter buttons */
export const categories = {
  "product-updates": { title: "Product Updates", description: "Product updates and release notes from the Slate team." },
  tips: { title: "Tips", description: "Practical how-tos for creating on-brand social content." },
  insights: { title: "Insights", description: "Trends, research, and takeaways from the social industry." },
  company: { title: "Company", description: "Culture, hiring, and stories from inside the Slate team." },
  "customer-stories": {
    title: "Customer Stories",
    description: "How brands, teams, and publishers use Slate, in their words and numbers.",
    metaTitle: "Slate Customer Stories | Case Studies | Slate",
    metaDescription: "How social teams at pro sports clubs, consumer brands, publishers, and software companies use Slate, with the results.",
  },
  "rio-prompt-guide-ai-editing-tips": {
    title: "Rio Prompt Guide: AI Editing Tips",
    description:
      "These blogs will be all about successful AI editing Rio prompts that will take you from raw footage to final edit as seamlessly as possible! We'll share Rio tips and Tricks and share tried and true prompts our team use everyday!",
  },
} satisfies Record<string, { title: string; description: string; metaTitle?: string; metaDescription?: string }>;

export type CategorySlug = keyof typeof categories;
export const categorySlugs = Object.keys(categories) as CategorySlug[];
export const isCategory = (slug: string): slug is CategorySlug => slug in categories;

const FOLDER = path.join(process.cwd(), "content/articles");

const readArticles = (): Article[] =>
  readdirSync(FOLDER)
    .map((file) => ({ slug: file.replace(".json", ""), ...(JSON.parse(readFileSync(path.join(FOLDER, file), "utf8")) as ArticleFile) }))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || (a.order ?? 0) - (b.order ?? 0));

let saved: Article[] | undefined;

/** Every article, newest first. While developing, the files are read again for each page. */
const allArticles = cache(() => (process.env.NODE_ENV === "production" ? (saved ??= readArticles()) : readArticles()));

export const getArticles = (category?: CategorySlug) => (category ? allArticles().filter((article) => article.category === category) : allArticles());

export const getArticle = (slug: string) => allArticles().find((article) => article.slug === slug);

export const getAuthor = ({ author }: Article): { name: string; role?: string; photo?: string } | undefined => author && authors[author];

/** The articles before and after this one in its category. The last one leads back to the first. */
export function getNeighbours({ slug, category }: Article) {
  const list = getArticles(category);
  const index = list.findIndex((article) => article.slug === slug);
  return { prev: list.at(index - 1)!, next: list[(index + 1) % list.length] };
}

/** The three newest other articles, from the same category where possible */
export function getRelated({ slug, category }: Article) {
  const others = allArticles().filter((article) => article.slug !== slug);
  const [same, rest] = [others.filter((a) => a.category === category), others.filter((a) => a.category !== category)];
  return [...same, ...rest].slice(0, 3);
}

const picture = ({ file, alt }: Picture, blur = true) => getImage(file, { alt, blur });

export const articleImage = ({ image }: Article) => image && picture(image);

export const articleBrand = ({ brand }: Article) => brand && { ...brand, logo: picture(brand.logo, false) };

export const articleDate = ({ publishedAt }: Article) => new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(publishedAt));

/** The part of an article that its card shows */
export function toCard(article: Article): ArticleCardData {
  const image = article.cardImage ?? article.image;
  return {
    slug: article.slug,
    title: article.title,
    category: categories[article.category].title,
    date: articleDate(article),
    image: image && picture(image),
    brand: articleBrand(article),
    isCustomerStory: article.category === "customer-stories",
  };
}

const PER_PAGE = 12;

const pageCount = (category?: CategorySlug) => Math.ceil(getArticles(category).length / PER_PAGE);

/** One page of the articles list, as shown on /resources and by its filter buttons */
export const getListing = (category: CategorySlug | undefined, page: number): ArticleListing => ({
  category: category ?? null,
  page,
  pageCount: pageCount(category),
  title: listingTitle(category, page),
  cards: getArticles(category)
    .slice((page - 1) * PER_PAGE, page * PER_PAGE)
    .map(toCard),
});

const listingInfo = (category?: CategorySlug): { title: string; description: string; metaTitle?: string; metaDescription?: string } =>
  category
    ? { metaDescription: "The AI Content Creation Platform for Social Teams.", ...categories[category] }
    : { title: "Resources", description: "Articles, guides, and product updates from the Slate team." };

function listingTitle(category: CategorySlug | undefined, page: number) {
  const { title, metaTitle = `${title} | Slate` } = listingInfo(category);
  return metaTitle + (page > 1 ? ` | Page ${page}` : "");
}

export function listingMetadata(category: CategorySlug | undefined, page: number) {
  const { description, metaDescription = description } = listingInfo(category);
  return pageMetadata(listingTitle(category, page), metaDescription);
}

/** The numbers of every page of a list after the first */
export const morePages = (category?: CategorySlug) => Array.from({ length: pageCount(category) - 1 }, (_, i) => String(i + 2));
