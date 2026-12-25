import { SplitLines } from "@/components/ui/SplitLines";
import { paragraphs, type Solution } from "@/lib/page-content";
import { HeroButtons } from "./HeroButtons";
import { Picture } from "./Picture";

/** Top of an industry page: the name on a photo, with the introduction below it */
export function IndustryHero({ solution }: { solution: Solution }) {
  const { title, text, icon: Icon, page } = solution;
  const { intro, ...media } = page.hero;
  return (
    <section className="container-sm enter-fade-up pt-safe-header">
      <div data-adjacent-sheet-target="">
        <div className="surface relative z-0 py-fluid-xl">
          <div className="dark flex flex-col items-start gap-fluid-lg">
            <SplitLines>
              <h1 className="heading-3xl min-h-[3lh] max-w-[12ch] text-white">{title}</h1>
            </SplitLines>
            <div className="enter-pop flex size-18.5 items-center justify-center rounded-md bg-neutral-300 max-md:hidden [@media(width>=1000px)_and_(min-aspect-ratio:16/7)]:hidden [@media(width>=1000px)_and_(min-aspect-ratio:16/8)]:size-14">
              <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
            </div>
          </div>
          <div className="absolute inset-0 z-below overflow-hidden rounded-t-lg bg-grey-200">
            <div className="absolute inset-0 motion-safe:pointer-fine:-inset-y-[10vh]" data-scroll="" data-scroll-speed="-0.1">
              <div className="enter-fade-scale size-full transform-gpu">
                <Picture {...media} sizes="100vw" />
              </div>
            </div>
            <div className="enter-fade pointer-events-none absolute inset-0 bg-[#2C2C2C]/20" aria-hidden="true" />
          </div>
        </div>
        <div className="surface white rounded-t-none py-fluid-xl">
          <div className="enter-fade @container grid grid-cols-2 gap-gutter">
            <div className="heading-xl col-span-full mb-fluid-xl max-w-[20ch] text-pretty">{text}</div>
            <div className="col-span-full flex flex-col items-start gap-fluid-md @xl:col-start-2">
              <div className="slate-wysiwyg wysiwyg wysiwyg-xl">
                {paragraphs(intro).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <HeroButtons />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
