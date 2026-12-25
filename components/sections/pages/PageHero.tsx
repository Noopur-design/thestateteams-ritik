import { SplitLines } from "@/components/ui/SplitLines";
import { paragraphs, type Service } from "@/lib/page-content";
import { HeroButtons } from "./HeroButtons";
import { Picture } from "./Picture";

type Props = {
  /** Small line above the title */
  name: string;
  hero: Service["page"]["hero"];
  /** Shape of the picture */
  ratio: string;
};

/** Top of a service page and of How It Works */
export function PageHero({ name, hero: { title, intro, ...media }, ratio }: Props) {
  return (
    <section className="container-sm enter-fade-up pt-safe-header">
      <div className="surface white flex flex-col gap-fluid-2xl py-fluid-2xl" data-adjacent-sheet-target="">
        <div className="flex flex-col items-start gap-fluid-md">
          <p className="text-lg text-forest-300">
            <span className="enter-pop inline-block">{name}</span>
          </p>
          <SplitLines>
            <h1 className="heading-2xl max-w-[20ch] text-pretty text-forest-500">{title}</h1>
          </SplitLines>
          <HeroButtons />
        </div>
        <div className="overflow-hidden rounded-lg bg-neutral-300" style={{ aspectRatio: ratio }}>
          <div className="enter-fade size-full">
            <Picture {...media} sizes="90vw" />
          </div>
        </div>
        <div className="enter-fade heading-md text-pretty text-forest-500">
          {paragraphs(intro).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
