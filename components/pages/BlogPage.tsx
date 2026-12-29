"use client";

import { useSite, useText } from "@/components/cms/SiteProvider";
import { PostList } from "@/components/sections/PostList";
import { withCaption } from "@/components/ui/withCaption";
import { shownPosts } from "@/lib/cms/posts";

export function BlogPage() {
  const text = useText();
  const posts = shownPosts(useSite());
  return (
    <main>
      <section className="container-sm mb-section pt-safe-header">
        <header className="mb-fluid-lg flex flex-col gap-fluid-xs">
          <h1 className="heading-display text-balance">{withCaption(text("blog.top.title"))}</h1>
          <p className="heading-xs max-w-[46ch] text-pretty text-ink-300">{text("blog.top.text")}</p>
        </header>
        {posts.length ? <PostList posts={posts} headings="h2" /> : <p className="heading-xs text-ink-300">The first article is on its way.</p>}
      </section>
    </main>
  );
}
