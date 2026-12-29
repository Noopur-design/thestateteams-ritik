"use client";

import { ArrowLeft } from "lucide-react";
import { useLinks, useSite, useText, useVideo } from "@/components/cms/SiteProvider";
import { PostList } from "@/components/sections/PostList";
import { ActionPanel } from "@/components/ui/ActionPanel";
import { ClipCard } from "@/components/ui/ClipCard";
import { Link } from "@/components/ui/Link";
import { RichText } from "@/components/ui/RichText";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { blocksOf, longDate, minutesOf, shownPosts } from "@/lib/cms/posts";

const MORE = 3;

type Props = {
  slug: string;
  body: string;
  /** The server does not know it and has given the page no title */
  isUnknown?: boolean;
};

/** `body` comes from the server. The other pages carry the articles without their texts, except where somebody previews changes. */
export function PostPage({ slug, body: published, isUnknown }: Props) {
  const site = useSite();
  const text = useText();
  const { getStarted } = useLinks();
  const video = useVideo();
  const posts = shownPosts(site);
  const at = posts.findIndex((post) => post.slug === slug);
  const post = posts[at];
  if (!post)
    return (
      <main className="container-sm mb-section flex flex-col items-start gap-fluid-sm pt-safe-header">
        <title>Article not found</title>
        <h1 className="heading-display text-balance">This article is not online.</h1>
        <Link href="/blog" className="heading-xs underline underline-offset-4">
          See all articles
        </Link>
      </main>
    );
  const body = post.body || published;
  const minutes = minutesOf(body);
  const clip = post.mediaId ? video(post.mediaId) : null;
  // The ones after it, and at the end of the list the first ones again
  const others = [...posts.slice(at + 1), ...posts.slice(0, at)].slice(0, MORE);
  return (
    <main>
      {isUnknown && <title>{`${post.title} | ${site.name}`}</title>}
      <article className="container-sm pt-safe-header">
        <Link href="/blog" className="text-md-medium inline-flex min-h-11 items-center gap-2 text-ink-300 hover:text-ink-500">
          <ArrowLeft className="size-5" strokeWidth={1.75} aria-hidden="true" />
          All articles
        </Link>
        <div className="mt-fluid-xs grid items-start gap-x-fluid-2xl gap-y-fluid-md md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <h1 className="heading-title max-w-[20ch] text-balance">{post.title}</h1>
            <p className="text-md mt-fluid-xs text-ink-300">
              <time dateTime={post.date}>{longDate(post.date)}</time>, {minutes} {minutes === 1 ? "minute" : "minutes"} to read
            </p>
            <div className="mt-fluid-md max-w-[68ch]">
              <RichText blocks={blocksOf(body)} />
            </div>
          </div>
          {clip && <ClipCard video={clip} className="top-28 w-[min(20vw,18rem)] max-md:hidden md:sticky" />}
        </div>
        <ActionPanel href={getStarted.href} label={getStarted.label} className="mt-fluid-lg!">
          <strong className="font-semibold text-ink-500">{text("blog.call.title")}</strong> {text("blog.call.text")}
        </ActionPanel>
      </article>
      {others.length > 0 ? (
        <section className="container-sm my-section">
          <SectionTitle>{text("blog.more.title")}</SectionTitle>
          <PostList posts={others} headings="h3" />
        </section>
      ) : (
        <div className="mb-section" />
      )}
    </main>
  );
}
