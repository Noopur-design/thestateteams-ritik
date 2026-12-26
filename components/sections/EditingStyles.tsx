"use client";

import { useSite, useText, useVideoAt } from "@/components/cms/SiteProvider";
import { ClipCard } from "@/components/ui/ClipCard";
import { withCaption } from "@/components/ui/withCaption";

/** The editing styles, each with a sample clip */
export function EditingStyles() {
  const { styles } = useSite();
  const text = useText();
  const videoAt = useVideoAt();
  if (!styles.length) return null;
  return (
    <section id="editing-styles" className="container-sm my-section">
      <div className="grid items-center gap-x-fluid-xl gap-y-fluid-lg rounded-lg bg-ink-500 p-[clamp(1.25rem,4vw,4.5rem)] text-white selection:bg-neutral-300! selection:text-ink-500! lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col gap-fluid-sm">
          <h2 className="heading-title text-balance">{withCaption(text("styles.title"))}</h2>
          <p className="heading-xs max-w-[30ch] text-pretty text-ink-200">{text("styles.text")}</p>
        </div>
        <ul className="grid list-none grid-cols-3 gap-gutter p-0 max-sm:gap-2.5">
          {styles.map((style) => (
            <li key={style.id}>
              <ClipCard video={videoAt(`style.${style.id}`)} className="max-sm:rounded-[14px]" />
              <h3 className="heading-sm mt-3 leading-tight font-semibold">{style.name}</h3>
              <p className="text-md mt-1 leading-[1.3] text-pretty text-ink-200 max-sm:hidden">{style.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
