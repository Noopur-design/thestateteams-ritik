import { RichText } from "@/components/ui/RichText";
import type { LegalText } from "@/lib/legal";

const formatDate = (day: string) => new Date(day).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });

/** Privacy policy, terms and other legal texts: the title on the left, the text on the right */
export const LegalPage = ({ page: { title, updated, body } }: { page: LegalText }) => (
  <main>
    <div className="container-sm pt-safe-header pb-fluid-xl">
      <div className="grid gap-gutter md:grid-cols-14">
        <div className="md:col-span-5">
          <h1 className="heading-lg">{title}</h1>
          <time className="text-md-medium mt-4 block text-forest-300" dateTime={updated}>
            Last updated: {formatDate(updated)}
          </time>
        </div>
        <RichText blocks={body} className="md:col-span-9" />
      </div>
    </div>
  </main>
);
