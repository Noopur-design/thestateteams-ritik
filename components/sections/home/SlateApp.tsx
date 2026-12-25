import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { Rive } from "@/components/ui/Rive";
import { getImage } from "@/lib/images";

/** The mobile app: a photo of a phone with a screenshot in it, and a moving app icon that links to the App Store */
export function SlateApp() {
  return (
    <div className="container-sm my-fluid-4xl">
      <div className="grid grid-cols-14 items-center gap-gutter">
        <div className="col-start-1 col-end-3 max-md:hidden">
          <div className="mt-[10%] translate-x-[-45%]">
            <div data-scroll="" data-scroll-speed="0.1">
              <Link
                href="https://apps.apple.com/us/app/slate-video-photo-editor/id1466527563"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Download on the App Store"
                className="flex aspect-209/212"
              >
                <Rive scene="logo" artboard="app-icon" stateMachine="app-icon" renderer="canvas-lite" className="pointer-events-none size-full" />
              </Link>
            </div>
          </div>
        </div>

        <div className="col-span-full md:col-start-6 md:col-end-14">
          <div className="relative aspect-1638/1928 overflow-hidden rounded-lg">
            {/* The photo has a hole where the phone's screen is. The screenshot behind it appears once the photo has loaded. */}
            <Media
              image={getImage("1792607874-image-3663.webp")}
              className="peer absolute inset-0 z-1"
              sizes="(min-width: 1000px) 60vw, 100vw"
            />
            <div className="absolute top-[13.108%] left-[32.7%] h-[65%] w-[35.31%] overflow-hidden opacity-0 transition-opacity duration-300 peer-data-loaded:opacity-100">
              <Media
                image={getImage("1792642268-d40d4117-651c-414f-93d6-07864c2548ff.webp")}
                className="size-full"
                sizes="(min-width: 1000px) 21vw, 36vw"
              />
            </div>
          </div>
          <div className="wysiwyg-forest heading-lg wysiwyg mt-fluid-sm max-w-[20ch] text-pretty">
            <p>Shoot it, finish it, and post it from the Slate app.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
