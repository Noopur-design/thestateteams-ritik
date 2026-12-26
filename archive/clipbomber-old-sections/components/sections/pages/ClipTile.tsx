import { InlineVideo } from "@/components/ui/InlineVideo";
import type { VideoData } from "@/lib/types";

/** A vertical clip, shown in full on a colored tile */
export const ClipTile = ({ video, color }: { video: VideoData; color: string }) => (
  <div className="flex size-full items-center justify-center p-[6%]" style={{ backgroundColor: color }}>
    <div className="h-full overflow-hidden rounded-md shadow-[0_20px_60px_rgba(6,25,26,0.28)]" style={{ aspectRatio: `${video.width} / ${video.height}` }}>
      <InlineVideo video={video} />
    </div>
  </div>
);
