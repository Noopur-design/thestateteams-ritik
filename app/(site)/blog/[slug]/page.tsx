import { notFound } from "next/navigation";
import { StructuredData } from "@/components/layout/StructuredData";
import { PostPage } from "@/components/pages/PostPage";
import { shownPosts } from "@/lib/cms/posts";
import { pageMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/server/site/published";
import { article, breadcrumbs } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

/** An article that is added in the panel gets its page when somebody asks for it the first time */
export const dynamicParams = true;
export const generateStaticParams = async () => shownPosts(await getSite()).map(({ slug }) => ({ slug }));

async function find({ params }: Props) {
  const { slug } = await params;
  const site = await getSite();
  const post = shownPosts(site).find((entry) => entry.slug === slug);
  if (!post) notFound();
  return { site, post, path: `/blog/${slug}` };
}

export async function generateMetadata(props: Props) {
  const { site, post, path } = await find(props);
  return pageMetadata(site, path, { title: post.title, description: post.description });
}

export default async function Page(props: Props) {
  const { site, post, path } = await find(props);
  return (
    <>
      <StructuredData facts={[() => article(site, post), () => breadcrumbs(["Home", "/"], ["Blog", "/blog"], [post.title, path])]} />
      <PostPage slug={post.slug} body={post.body} />
    </>
  );
}
