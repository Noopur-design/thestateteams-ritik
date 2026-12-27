import { Info } from "lucide-react";
import { RichText } from "@/components/ui/RichText";
import type { LegalText } from "@/content/legal";
import { pageMetadata } from "@/lib/metadata";
import { env, isLive } from "@/lib/server/env";
import { getSite } from "@/lib/server/site/published";

const formatDate = (day: string) => new Date(day).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });

export async function legalMetadata(path: string, { title, description, isDraft }: LegalText) {
  const site = await getSite();
  return pageMetadata(site, path, { title, description: description(site.name) }, !isDraft);
}

/** Privacy policy and terms: the title on the left, the text on the right */
export async function LegalPage({ page: { title, updated, isDraft, body } }: { page: LegalText }) {
  const facts = { site: await getSite(), isStored: isLive(), isForwarded: !!env.formEndpoint, hasLogs: env.isOwnServer };
  return (
    <main>
      <div className="container-sm pt-safe-header pb-fluid-xl">
        <div className="grid gap-gutter md:grid-cols-14">
          <div className="md:col-span-5">
            <h1 className="heading-lg">{title}</h1>
            <time className="text-md-medium mt-4 block text-ink-300" dateTime={updated}>
              Last updated: {formatDate(updated)}
            </time>
          </div>
          <div className="md:col-span-9">
            {isDraft && (
              <p className="text-md mb-fluid-md flex items-start gap-3 rounded-md bg-neutral-500 p-fluid-sm leading-[135%] text-pretty text-ink-500">
                <Info className="mt-px size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                This page is a draft. The final text will be published before the site officially opens.
              </p>
            )}
            <RichText blocks={body(facts)} />
          </div>
        </div>
      </div>
    </main>
  );
}
