import { ProcessScene } from "@/components/sections/process/scenes";
import { Button } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { steps } from "@/content/process";

/** How we work, in four pictures */
export const Process = () => (
  <section className="container-sm my-section">
    <SectionTitle
      color="green"
      action={
        <Button href="/how-it-works" variant="white" className="max-sm:hidden">
          How It Works
        </Button>
      }
    >
      Send the footage, we handle the *rest*.
    </SectionTitle>
    <ol className="grid list-none grid-cols-2 gap-x-gutter gap-y-fluid-md p-0 max-sm:gap-x-3 sm:grid-cols-4">
      {steps.map(({ scene, title, text }) => (
        <li key={scene} className="flex flex-col gap-1.5">
          <div className="mb-2 aspect-square overflow-hidden rounded-lg">
            <ProcessScene name={scene} />
          </div>
          <h3 className="heading-sm leading-[1.15] font-semibold text-pretty">{title}</h3>
          <p className="text-md max-w-[32ch] leading-[1.35] text-pretty text-forest-300 max-sm:text-[0.9375rem]">{text}</p>
        </li>
      ))}
    </ol>
  </section>
);
