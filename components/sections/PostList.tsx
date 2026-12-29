"use client";

import { useVideo } from "@/components/cms/SiteProvider";
import { ClipCard } from "@/components/ui/ClipCard";
import { Link } from "@/components/ui/Link";
import type { Post } from "@/lib/cms/types";

/** Articles under each other, each with its clip on the left */
export function PostList({ posts, headings: Heading }: { posts: Post[]; headings: "h2" | "h3" }) {
  const video = useVideo();
  return (
    <ul className="list-none p-0">
      {posts.map(({ id, slug, title, description, mediaId }) => {
        const clip = mediaId ? video(mediaId) : null;
        return (
          <li key={id} className="border-t border-ink-500/15 last:border-b">
            <Link href={`/blog/${slug}`} className="group/card flex items-center gap-fluid-md py-fluid-sm max-sm:gap-4">
              {/* Without a description, so that the name of the link starts with the title */}
              {clip && <ClipCard video={{ ...clip, alt: undefined }} className="w-20 shrink-0 rounded-[12px]! md:w-28 md:rounded-[16px]!" />}
              <span className="block min-w-0">
                <Heading className="heading-lg text-balance transition-colors duration-(--transition-duration-fast) md:[@media(hover:hover)]:group-hover/card:text-accent-deep">
                  {title}
                </Heading>
                <span className="text-lg mt-2 block max-w-[60ch] font-normal text-pretty text-ink-300 max-sm:mt-1.5">{description}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
