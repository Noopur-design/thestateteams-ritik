import { Info } from "lucide-react";
import { RichText } from "@/components/ui/RichText";
import type { LegalText } from "@/content/legal";
import { pageMetadata } from "@/lib/metadata";

const formatDate = (day: string) => new Date(day).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });

export const legalMetadata = ({ title, description, isDraft }: LegalText) => ({
  ...pageMetadata(title, description),
  ...(isDraft && { robots: { index: false } }),
});

/** Privacy policy and terms: the title on the left, the text on the right */
export const LegalPage = ({ page: { title, updated, isDraft, body } }: { page: LegalText }) => (
  <main>
    <div className="container-sm pt-safe-header pb-fluid-xl">
      <div className="grid gap-gutter md:grid-cols-14">
        <div className="md:col-span-5">
          <h1 className="heading-lg">{title}</h1>
          <time className="text-md-medium mt-4 block text-forest-300" dateTime={updated}>
            Last updated: {formatDate(updated)}
          </time>
        </div>
        <div className="md:col-span-9">
          {isDraft && (
            <p className="text-md mb-fluid-md flex items-start gap-3 rounded-md bg-neutral-500 p-fluid-sm leading-[135%] text-pretty text-forest-500">
              <Info className="mt-px size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              This page is a draft. The parts in [square brackets] still have to be filled in before the site goes live.
            </p>
          )}
          <RichText blocks={body} />
        </div>
      </div>
    </div>
  </main>
);
