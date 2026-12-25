import { Clock } from "lucide-react";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import { Rive } from "@/components/ui/Rive";
import { getImage } from "@/lib/images";
import { VideoSplitterRoot } from "./video-splitter/VideoSplitterRoot";

const video = { id: "UW5Qg003XN1X3dXXAAAe02m5AfiGoVHtZi", poster: "/images/video-UW5Qg003XN1X3dXX-4f5832.jpg", width: 447, height: 782 };

/** The clips the video is cut into, in seconds */
const chapters = [
  { title: "Setting Playoff Expectations", start: 1, end: 16, image: "1792593784-04b7b67bc26dc60d16cd9d4492232d24e8e375b2-afef48.webp" },
  { title: "Warriors’ Playoff Positioning Strategy", start: 16, end: 28, image: "1792593811-99eb0e4dde4cd19e3273a8dbb976d210e7f6e176-46ffaa.webp" },
  { title: "Team Roster Concerns", start: 28, end: 47, image: "1792593811-456c288948c4c59e57d5bd1c4c2dcdfdae5905c4-711bcd.webp" },
  { title: "Warriors’ Potential Playoff Push", start: 47, end: 71, image: "1792593811-e627b94597f9a5ae559eee089ff6688f73fe8b5a-a610f3.webp" },
];

/** A long video that is cut into clips, which the visitor can then play one by one */
export function VideoSplitter() {
  return (
    <div className="container-sm my-fluid-4xl md:my-fluid-5xl">
      <VideoSplitterRoot>
        <div
          className="c-video-splitter_stage @container relative col-span-full aspect-335/557 max-md:max-w-100 md:aspect-912/573 lg:col-span-11 lg:col-start-3 xl:col-span-10 xl:col-start-5"
          data-scene-stage=""
        >
          <div className="c-video-splitter_chapters flex-col bg-white" data-splitter-chapters="">
            <div className="flex size-full flex-col gap-3 overflow-hidden p-4 max-md:h-auto max-md:overflow-visible md:p-fluid-sm md:py-fluid-md">
              <p className="heading-sm text-forest-500">🔥 Hot Takes</p>
              <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden max-md:min-h-min max-md:flex-none max-md:overflow-visible md:justify-center-safe">
                {chapters.map(({ title, start, end, image }, index) => (
                  <button
                    key={title}
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-3 rounded-md bg-neutral-300 p-2 text-left transition-colors ease-in-out aria-pressed:bg-[#E4C3FF]"
                    aria-pressed={index === 0}
                    data-chapter-start={start}
                  >
                    <div className="size-[9cqi] shrink-0 overflow-hidden rounded-sm bg-neutral-500">
                      <Media image={getImage(image)} sizes="9vw" className="size-full" />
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
            <InlineVideo video={video} playMode="manual" />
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
