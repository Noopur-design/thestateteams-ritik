import Image from "next/image";
import type { CSSProperties } from "react";
import { Media } from "@/components/ui/Media";
import { Rive } from "@/components/ui/Rive";
import { getImage } from "@/lib/images";

/** Posts of customers: on a phone, as photos and as a story */
export const FeedShowcase = () => (
  <section className="container max-md:mt-fluid-4xl md:mt-[clamp(-4rem,-10vw,-1rem)] lg:mt-[clamp(-8rem,-18vw,-3rem)]">
    <div className="grid grid-cols-6 items-start gap-x-gutter max-md:gap-y-fluid-3xl md:grid-cols-16">
      <div className="row-start-1 max-md:col-span-4 max-md:col-start-3 md:col-span-4 md:col-start-12">
        <div className="w-[min(100%,22rem)] max-md:mx-auto max-md:pl-[5%] md:w-full">
          <Phone />
        </div>
      </div>
      <div className="row-start-2 max-md:col-span-5 md:col-span-3 md:col-start-1 md:mt-(--stack-pull)" style={photoPosition}>
        <div className="flex max-md:transform-none! max-md:gap-fluid-lg md:flex-col md:gap-fluid-lg" data-scroll="" data-scroll-speed="0.2">
          {["1792540580-img_5085.webp", "1792540240-outsidelands.webp"].map((name) => (
            <div key={name} className="overflow-hidden rounded-md">
              <Media image={getImage(name)} sizes="(min-width: 1000px) 18vw, 40vw" className="w-full" />
            </div>
          ))}
        </div>
      </div>
      <div
        className="grid items-center gap-gutter max-md:col-span-6 max-md:row-start-3 max-md:grid-cols-6 max-md:gap-y-fluid-4xl md:col-start-6 md:col-end-17 md:row-start-2 md:grid-cols-11 md:pt-(--stack-third)"
        style={photoPosition}
      >
        <div className="max-md:order-2 max-md:col-span-4 max-md:col-start-2 md:col-start-1 md:col-end-7 md:px-[10%]">
          <Story />
        </div>
        <div
          className="flex flex-col items-start gap-fluid-xs max-md:order-1 max-md:col-span-6 md:col-span-5 md:pb-fluid-2xl"
          data-rive-plays-reduced=""
        >
          <Rive
            scene="inline-text"
            artboard="inline-text_like-comment"
            stateMachine="inline-text_like-comment"
            alignment="center"
            className="aspect-[156/134] w-[9.75rem]"
          />
          <p className="max-md:heading-lg md:heading-md max-w-[16ch] text-pretty max-md:-mt-fluid-xs">The feeds you love are made with Slate.</p>
        </div>
      </div>
    </div>
  </section>
);

/** Height of the two photos together, compared to their width */
const PHOTOS_RATIO = 1815 / 1155 + 1920 / 1080;

/** On large screens the photos start halfway up beside the phone, and the story at a third of their height */
const photoPosition = {
  "--stack-pull": `calc(-50% * ${PHOTOS_RATIO} - var(--spacing-fluid-lg) / 2)`,
  "--stack-third": `calc((100% / 3) * ${PHOTOS_RATIO} * (3 / 11) + var(--spacing-fluid-lg) / 3)`,
} as CSSProperties;

const Phone = () => (
  <div className="enter-fade-up relative aspect-[721/1481] w-full">
    <div className="absolute inset-[1.2%_4%_1.8%_4%] overflow-hidden rounded-lg">
      <Media image={getImage("1792535087-jdsports.webp")} sizes="(min-width: 1000px) 25vw, 60vw" className="size-full" />
    </div>
    <Image
      src="/images/phone-frame.RLZ5Iw21-aaba76.png"
      alt=""
      width={721}
      height={1481}
      sizes="(min-width: 1000px) 25vw, 60vw"
      className="pointer-events-none absolute inset-0 z-1 size-full"
    />
  </div>
);

/** A story that shows who posted it while the mouse is over it */
const Story = () => (
  <div className="group relative overflow-hidden rounded-lg">
    <Media image={getImage("1793665056-styles.webp")} sizes="(min-width: 1000px) 33vw, 65vw" className="w-full" />
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-1 flex items-center gap-2 bg-linear-to-b from-black/50 to-transparent px-5 pt-5 pb-8"
      aria-hidden="true"
    >
      <div className="size-11 shrink-0 scale-0 overflow-hidden rounded-full motion-safe:transition-transform motion-safe:duration-350 motion-safe:ease-(--ease-bounce) pointer-fine:group-hover:scale-100">
        <Media image={getImage("1793665091-msg-8c210a.webp")} sizes="44px" className="size-full" />
      </div>
      <div className="text-lg flex min-w-0 flex-1 items-baseline gap-1.5 opacity-0 motion-safe:transition-opacity motion-safe:duration-350 pointer-fine:group-hover:opacity-100">
        <span className="text-sm truncate font-semibold text-white">thegarden</span>
        <span className="text-sm shrink-0 text-white/70">14h</span>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1 scale-0 rounded-full bg-white motion-safe:transition-transform motion-safe:delay-0 motion-safe:duration-500 motion-safe:ease-(--ease-bounce) pointer-fine:group-hover:scale-100 motion-safe:pointer-fine:group-hover:delay-[calc(var(--i)*80ms)]"
            style={{ "--i": i } as CSSProperties}
          />
        ))}
      </div>
    </div>
  </div>
);
