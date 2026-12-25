import { Clock } from "lucide-react";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import { Rive } from "@/components/ui/Rive";
import { homeMedia } from "@/content/media";
import { StepText } from "./StepText";
import { VideoSplitterRoot } from "./video-splitter/VideoSplitterRoot";

/** The moments found in the recording, in seconds. Change these when homeMedia.splitter is replaced. */
const chapters = [
  { title: "The question everyone asks", start: 1, end: 16 },
  { title: "A mistake worth sharing", start: 16, end: 28 },
  { title: "The advice that stuck", start: 28, end: 47 },
  { title: "What happens next", start: 47, end: 71 },
];

/** Step 2: a long recording is cut into moments, which the visitor can then play one by one */
export function VideoSplitter() {
  return (
    <div className="container-sm my-fluid-4xl md:my-fluid-5xl">
      <VideoSplitterRoot>
        <div className="col-span-full max-xl:mb-fluid-lg xl:col-span-4 xl:pt-fluid-3xl">
          <StepText step={2} />
        </div>
        <div
          className="c-video-splitter_stage @container relative col-span-full aspect-335/557 max-md:max-w-100 md:aspect-912/573 lg:col-span-11 lg:col-start-3 xl:col-span-10 xl:col-start-5"
          data-scene-stage=""
        >
          <div className="c-video-splitter_chapters flex-col bg-white" data-splitter-chapters="">
            <div className="flex size-full flex-col gap-3 overflow-hidden p-4 max-md:h-auto max-md:overflow-visible md:p-fluid-sm md:py-fluid-md">
              <p className="heading-sm text-forest-500">🔥 Hot Takes</p>
              <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden max-md:min-h-min max-md:flex-none max-md:overflow-visible md:justify-center-safe">
                {chapters.map(({ title, start, end }, index) => (
                  <button
                    key={title}
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-3 rounded-md bg-neutral-300 p-2 text-left transition-colors ease-in-out aria-pressed:bg-[#E4C3FF]"
                    aria-pressed={index === 0}
                    data-chapter-start={start}
                  >
                    <div className="size-[9cqi] shrink-0 overflow-hidden rounded-sm bg-neutral-500">
                      <Media image={homeMedia.chapters[index]} sizes="9vw" className="size-full" />
                    </div>
                    <div className="flex h-full min-w-0 flex-1 flex-col justify-between">
                      <p className="text-md-medium truncate text-forest-500">{title}</p>
                      <p className="text-sm mt-0.5 flex items-center gap-1 text-forest-500">
                        <Clock className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        {`${end - start}s`}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="c-video-splitter_video" data-splitter-video="">
            <InlineVideo video={homeMedia.splitter} playMode="manual" />
          </div>
          <Rive
            scene="video-splitter"
            artboard="video-splitter"
            stateMachine="video-splitter"
            artboardMobile="mobile_video-splitter"
            stateMachineMobile="mobile_video-splitter"
            className="c-video-splitter_scene absolute inset-0 z-20 size-full"
          />
        </div>
      </VideoSplitterRoot>
    </div>
  );
}
