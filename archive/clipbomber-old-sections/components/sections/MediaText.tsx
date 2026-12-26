import clsx from "clsx";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

type MediaTextProps = {
  title: string;
  /** An image or video */
  media: ReactNode;
  mediaSide: "left" | "right";
  /** Shape of the media, e.g. "4 / 3". Leave out to use its own. */
  mediaRatio?: string;
  eyebrow?: string;
  button?: { href: string; label: string };
  /** Paragraphs and lists */
  children: ReactNode;
};

/** A picture or video next to a title with a text */
export const MediaText = ({ title, media, mediaSide, mediaRatio, eyebrow, button, children }: MediaTextProps) => (
  <section className="container-sm my-fluid-xl">
    <div className="surface white py-unit-md md:py-fluid-xl">
      <div className="grid grid-cols-1 items-center gap-x-gutter gap-y-fluid-2xl md:grid-cols-12">
        <div
          className={clsx("overflow-hidden rounded-md md:col-span-6 md:row-start-1", mediaSide === "left" ? "md:col-start-1" : "md:col-start-7")}
          style={{ aspectRatio: mediaRatio }}
        >
          {media}
        </div>
        <div className={clsx("flex flex-col items-start gap-fluid-sm md:col-span-5 md:row-start-1", mediaSide === "left" && "md:col-start-8")}>
          {eyebrow && (
            <Badge variant="outline" className="text-md-medium">
              {eyebrow}
            </Badge>
          )}
          <h2 className="heading-lg max-w-[16ch] text-pretty text-forest-500">{title}</h2>
          <div className="heading-xs wysiwyg max-w-[30ch] text-forest-300">{children}</div>
          {button && (
            <Button href={button.href}>
              <span>{button.label}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  </section>
);
