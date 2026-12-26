import { InlineVideo } from "@/components/ui/InlineVideo";
import { withCaption } from "@/components/ui/withCaption";
import { editingStyles } from "@/content/process";

/** The three editing styles from content/process.ts, each with a sample clip */
export const EditingStyles = () => (
  <section id="editing-styles" className="container-sm my-section">
    <div className="grid items-center gap-x-fluid-xl gap-y-fluid-lg rounded-lg bg-ink-500 p-[clamp(1.25rem,4vw,4.5rem)] text-white selection:bg-neutral-300! selection:text-ink-500! lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
      <div className="flex flex-col gap-fluid-sm">
        <h2 className="heading-title text-balance">{withCaption("Three styles to *start* from.", "cyan")}</h2>
        <p className="heading-xs max-w-[30ch] text-pretty text-ink-200">Add your fonts, colors and logo, and the clips look like yours.</p>
      </div>
      <ul className="grid list-none grid-cols-3 gap-gutter p-0 max-sm:gap-2.5">
        {editingStyles.map(({ name, text, video }) => (
          <li key={name}>
            <div className="aspect-4/5 overflow-hidden rounded-md">
              <InlineVideo video={video} />
            </div>
            <h3 className="heading-sm mt-3 leading-tight font-semibold">{name}</h3>
            <p className="text-md mt-1 leading-[1.3] text-pretty text-ink-200 max-sm:hidden">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
