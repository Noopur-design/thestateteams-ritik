import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import { getImage } from "@/lib/images";
import type { MediaContent } from "@/lib/page-content";

type Props = MediaContent & {
  /** cover: fills its box. natural: full width at its own height. */
  fit?: "cover" | "natural";
  sizes?: string;
};

/** The image or video of a section */
export function Picture({ image, alt, video, fit = "cover", sizes = "(min-width: 1000px) 45vw, 90vw" }: Props) {
  if (video) return <InlineVideo video={video} objectFit={fit === "natural" ? "contain" : undefined} />;
  return image && <Media image={getImage(image, { alt })} fit={fit} sizes={sizes} className={fit === "natural" ? "w-full" : "size-full"} />;
}
