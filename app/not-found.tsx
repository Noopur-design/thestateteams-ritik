import { SiteChrome } from "@/components/layout/SiteChrome";
import { Button } from "@/components/ui/Button";
import { CursorWord } from "@/components/ui/CursorWord";
import { forEveryPage, getPublished } from "@/lib/server/site/published";

/** Shown for addresses that do not exist */
export default async function NotFound() {
  return (
    <SiteChrome saved={forEveryPage(await getPublished())}>
      <main>
        <title>Page not found</title>
        <section className="flex min-h-svh items-center justify-center py-safe-header">
          <div className="container-sm flex flex-col items-center justify-center gap-fluid-md text-center text-balance">
            <CursorWord playOnVisible>
              <h1 className="heading-3xl max-w-[16ch] text-ink-500">
                Page <strong>not</strong> found
              </h1>
            </CursorWord>
            <p className="enter-fade-up heading-xs max-w-[28ch] text-ink-500">The page you&apos;re looking for doesn&apos;t exist, or it may have moved.</p>
            <div>
              <Button href="/" variant="accent" className="enter-pop delay-300">
                Back to home
              </Button>
            </div>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
