import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import type { Service } from "@/lib/page-content";

const frame = "absolute overflow-hidden rounded-[3.5cqi] shadow-[0_1.5cqi_6cqi_rgba(6,25,26,0.28)]";

/** Where the clip and the other moments stand on the colored background. All of them fit inside it, so no caption is cut off. */
const layouts: Record<Service["layout"], { clip: string; stills: string[] }> = {
  // One in front of two
  fan: {
    clip: "top-[7%] left-1/2 h-[86%] aspect-9/16 -translate-x-1/2",
    stills: ["top-[17%] left-[9%] h-[66%] aspect-9/16 -rotate-6", "top-[17%] right-[9%] h-[66%] aspect-9/16 rotate-6"],
  },
  // Two of the same size
  pair: { clip: "top-[8%] right-[51.5%] h-[84%] aspect-9/16", stills: ["top-[8%] left-[51.5%] h-[84%] aspect-9/16"] },
  // One with another behind it
  peek: { clip: "top-[7%] left-[22%] h-[86%] aspect-9/16", stills: ["top-[17%] right-[18%] h-[70%] aspect-9/16 rotate-6"] },
};

/** A finished clip of a service with its neighbours, on the color of that service */
export const ServicePicture = ({ media, layout, color }: Service) => {
  const { clip, stills } = layouts[layout];
  return (
    <div className="@container relative size-full overflow-hidden" style={{ backgroundColor: color }} aria-hidden="true">
      {stills.map((place, i) => (
        <div key={place} className={`${frame} ${place}`}>
          <Media image={media.stills[i]} sizes="(min-width: 1000px) 20vw, 40vw" className="size-full" />
        </div>
      ))}
      <div className={`${frame} ${clip}`}>
        <InlineVideo video={media.sample} />
      </div>
    </div>
  );
};
