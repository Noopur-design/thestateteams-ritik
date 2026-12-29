"use client";

import { Film } from "lucide-react";
import { useMemo, useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { WithPreview } from "@/components/admin/SitePreview";
import { Btn, newId, Page, Panel, Tag, TextArea, TextInput, today, Toggle } from "@/components/admin/ui";
import { CardThumb } from "@/components/admin/videos/Thumb";
import { VideoPicker } from "@/components/admin/videos/VideoPicker";
import { RichText } from "@/components/ui/RichText";
import { withChanges } from "@/lib/cms/defaults";
import { blocksOf, deadLinks, longDate, minutesOf, postLimits, shownPosts, slugOf } from "@/lib/cms/posts";
import { pages } from "@/lib/cms/texts";
import type { Post, SiteDoc } from "@/lib/cms/types";
import { ItemList } from "./ItemList";

/** An address that no other article has */
const freeSlug = (title: string, id: string, posts: Post[]) => {
  const start = slugOf(title) || `article-${id.slice(0, 8)}`;
  const isTaken = (slug: string) => posts.some((post) => post.id !== id && post.slug === slug);
  let slug = start;
  for (let i = 2; isTaken(slug); i++) slug = `${start.slice(0, 76)}-${i}`;
  return slug;
};

/** Every address of the site that a link can lead to */
const addressesOf = ({ services, posts }: SiteDoc) => [
  ...pages.filter(({ id }) => id !== "service" && id !== "all").map(({ path }): string => path),
  ...services.filter(({ isHidden }) => !isHidden).map(({ slug }) => `/services/${slug}`),
  ...posts.filter(({ isHidden }) => !isHidden).map(({ slug }) => `/blog/${slug}`),
  ...["/privacy", "/terms", "/refund-policy"],
];

/** The articles of the blog */
export function BlogAdminPage() {
  const { site, change } = useAdmin();
  const { posts } = site;
  const count = shownPosts(site).length;
  return (
    <Page title="Blog" text="Articles for people who may become clients. Write about what you know, and only what is true.">
      <WithPreview path="/blog">
        <Panel title="Your articles" text={`${count === 1 ? "One article is" : `${count} articles are`} on the website after you publish, the newest first.`}>
          <ItemList<Post>
            items={posts}
            onChange={(next, note) => change("posts", next, note)}
            noun="article"
            idOf={({ id }) => id}
            title={({ title }) => title}
            text={({ date, body }) => `${longDate(date)}, ${minutesOf(body)} min to read`}
            lead={({ mediaId }) => <CardThumb item={site.media.find(({ id }) => id === mediaId)} className="w-8 rounded-[6px]!" />}
            tags={({ isHidden }) => isHidden && <Tag tone="warn">Hidden</Tag>}
            emptyText="An answer to a question that clients often ask is a good first article."
            // Hidden until it is finished, so that half an article never gets published by mistake
            create={() => {
              const id = newId();
              return { id, slug: `article-${id.slice(0, 8)}`, title: "", description: "", date: today(), mediaId: null, body: "", isHidden: true };
            }}
          >
            {(post, set) => <PostFields post={post} set={set} posts={posts} />}
          </ItemList>
        </Panel>
      </WithPreview>
    </Page>
  );
}

function PostFields({ post, set, posts }: { post: Post; set: (post: Post) => void; posts: Post[] }) {
  const { site, workspace, toast } = useAdmin();
  const [isPicking, setPicking] = useState(false);
  const { id, slug, title, description, date, mediaId, body, isHidden } = post;
  /** Visitors have seen it, or see it now */
  const isKnown = useMemo(() => shownPosts(withChanges(workspace.live)).some((other) => other.id === id), [workspace.live, id]);
  const isAddressFixed = !!post.isAddressFixed || isKnown;
  const edit = (next: Partial<Post>) => set({ ...post, ...next, ...(isAddressFixed && { isAddressFixed }) });
  const isFinished = !!title.trim() && !!description.trim() && !!body.trim();
  const blocks = useMemo(() => blocksOf(body), [body]);
  const dead = useMemo(() => deadLinks(body, addressesOf(site)), [body, site]);
  /** What is wrong with a text. An article that is not shown yet may be unfinished. */
  const wrong = (key: keyof typeof postLimits, text: string) => {
    const [value, most] = [post[key], postLimits[key]];
    if (value.length > most) return `This is too long to be saved: ${value.length} characters, and ${most} fit.`;
    return !isHidden && !value.trim() ? text : undefined;
  };
  return (
    <>
      <TextInput
        label="Title"
        value={title}
        // The address follows the title until visitors have seen it. After that it stays, so that links to it go on working.
        onChange={(next) => edit({ title: next, ...(!isAddressFixed && { slug: freeSlug(next, id, posts) }) })}
        hint={`Address: /blog/${slug}`}
        error={wrong("title", "The article needs a title.")}
      />
      <TextArea
        label="In one or two sentences"
        rows={2}
        value={description}
        onChange={(next) => edit({ description: next })}
        hint="It stands in the list of articles and in search results."
        error={wrong("description", "Write a sentence about what is in it.")}
      />
      <TextArea
        label="Text"
        rows={16}
        value={body}
        onChange={(next) => edit({ body: next })}
        hint="An empty line starts a new paragraph, ## in front of a line makes a heading, and - a line of a list. A link: [our prices](/pricing). Bold: **words**."
        error={
          wrong("body", "There is no text yet.") ??
          (dead.length ? `${dead.length === 1 ? "This link leads" : "These links lead"} nowhere: ${dead.join(", ")}` : undefined)
        }
      />
      {blocks.length > 0 && (
        <details className="rounded-[14px] bg-neutral-300 p-4">
          <summary className="cursor-pointer text-[0.9375rem] font-medium">Look at the text</summary>
          {/* Only to look at: a link would leave the panel */}
          <div inert className="mt-3">
            <RichText blocks={blocks} />
          </div>
        </details>
      )}
      <div className="flex flex-wrap items-end gap-4">
        <TextInput label="Date" type="date" value={date} onChange={(next) => next && edit({ date: next })} />
        <div className="flex items-center gap-3">
          <CardThumb item={site.media.find((item) => item.id === mediaId)} className="w-10" />
          <Btn size="sm" icon={Film} className="min-h-10" onClick={() => setPicking(true)}>
            {mediaId ? "Change the clip" : "Choose a clip"}
          </Btn>
        </div>
      </div>
      <Toggle
        label="Show on the website"
        hint={isFinished ? undefined : "Fill in the title, the sentence and the text first."}
        checked={!isHidden}
        onChange={(isShown) => (isShown && !isFinished ? toast("Fill in the title, the sentence and the text first.", "bad") : edit({ isHidden: !isShown }))}
      />
      <VideoPicker
        title="Clip next to the article"
        isOpen={isPicking}
        onClose={() => setPicking(false)}
        current={mediaId}
        canBeEmpty
        onPick={(next) => edit({ mediaId: next })}
      />
    </>
  );
}
