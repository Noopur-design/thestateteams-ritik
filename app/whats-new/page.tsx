import { UpdateArticle } from "@/components/sections/updates/UpdateArticle";
import { UpdatesListing } from "@/components/sections/updates/UpdatesListing";
import { SplitLines } from "@/components/ui/SplitLines";
import { pageMetadata } from "@/lib/metadata";
import { getGroups, getUpdates } from "@/lib/updates";

export const metadata = pageMetadata("What's new in Slate | Slate", "Product updates and release notes from the Slate team.");

export default function WhatsNewPage() {
  return (
    <main>
      <div className="container-sm pt-safe-header pb-fluid-3xl">
        <header className="mb-fluid-md flex flex-col items-center gap-fluid-md pt-fluid-md text-center">
          <SplitLines>
            <h1 className="heading-xl max-w-[912px] text-forest-500">What&apos;s new in Slate</h1>
          </SplitLines>
        </header>
        <div className="grid gap-gutter md:grid-cols-14">
          <div className="md:col-span-10 md:col-start-3">
            <UpdatesListing
              items={getUpdates().map((update) => ({
                slug: update.slug,
                groups: getGroups(update),
                article: <UpdateArticle update={update} isInList />,
              }))}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
