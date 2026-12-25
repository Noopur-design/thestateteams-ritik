import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Media } from "@/components/ui/Media";
import { Modal } from "@/components/ui/Modal";
import type { ImageData } from "@/lib/types";

type FeatureModalProps = {
  /** Small line above the title */
  eyebrow: string;
  title: string;
  image: ImageData;
  text: string;
  link: { href: string; label: string };
  /** Replaces the standard round button that opens the window */
  trigger?: ReactNode;
};

/** The window with more about a feature: a picture, a short text and a link */
export function FeatureModal({ eyebrow, title, image, text, link, trigger }: FeatureModalProps) {
  return (
    <Modal label={title} trigger={trigger}>
      <p className="text-sm text-forest-300">{eyebrow}</p>
      <h3 className="heading-lg text-balance text-forest-500">{title}</h3>
      <Media image={image} fit="natural" className="w-full shrink-0 overflow-hidden rounded-md bg-grey-200" sizes="(min-width: 1000px) 44rem, 100vw" />
      <div className="wysiwyg-forest text-md wysiwyg text-pretty">
        <p>{text}</p>
      </div>
      <div>
        <Button href={link.href}>
          <span>{link.label}</span>
        </Button>
      </div>
    </Modal>
  );
}
