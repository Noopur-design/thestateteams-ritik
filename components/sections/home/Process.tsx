import { Button } from "@/components/ui/Button";
import { ClipCard } from "@/components/ui/ClipCard";
import { withCaption } from "@/components/ui/withCaption";
import { walkthrough } from "@/content/media";
import { steps } from "@/content/process";

/** How we work: one clip, and the four steps next to it */
export const Process = () => (
  <section className="container-sm my-section">
    <div className="grid items-center gap-x-fluid-2xl sm:grid-cols-[auto_minmax(0,1fr)]">
      <ClipCard video={walkthrough} className="w-[34vw] max-sm:hidden md:w-[25vw] 2xl:w-[22vw]" />
      <div>
        <h2 className="heading-title max-w-[15ch] text-balance">{withCaption("Send the footage, we handle the *rest*.")}</h2>
        <ol className="mt-fluid-md list-none p-0">
          {steps.map(({ title, text }) => (
            <li key={title} className="border-t border-ink-500/15 py-[clamp(0.875rem,1.5vw,1.5rem)]">
              <h3 className="heading-sm leading-tight font-semibold">{title}</h3>
              <p className="text-lg mt-1 font-normal text-pretty text-ink-300 max-sm:text-[1rem]">{text}</p>
            </li>
          ))}
        </ol>
        <Button href="/how-it-works" variant="white" className="mt-3">
          How It Works
        </Button>
      </div>
    </div>
  </section>
);
