import Image from "next/image";
import { Media } from "@/components/ui/Media";
import type { ImageData } from "@/lib/types";

/** Two ways in which the photos can stick out of the folder */
export type Peek = "a" | "b";

/** The green folder, with photos that look out of it when the tile has an "is-peek" class */
export function Folder({ pictures }: { pictures: Record<Peek, ImageData[]> }) {
  return (
    <div className="relative mx-auto flex w-full max-w-[12rem] justify-center py-fluid-sm sm:max-w-[14rem] md:py-fluid-md 3xl:max-w-[18rem]">
      <div className="c-media-hub_folder pointer-events-none relative aspect-846/561 w-full" data-folder="" aria-hidden="true">
        <Image
          src="/images/folder-back.B3MkR9OE-02c931.png"
          alt=""
          width={846}
          height={561}
          sizes="(min-width: 1800px) 288px, 224px"
          className="absolute inset-0 size-full object-contain"
        />
        {/* A sheet of paper */}
        <svg className="absolute inset-0 size-full" viewBox="0 0 846 561" fill="none">
          <rect x="108" y="84" width="618" height="444" rx="18" fill="#fff" />
        </svg>
        {/* Where the photos of the wall fly to */}
        <div className="absolute inset-[18%_12%_28%]" data-pocket="" />
        <div className="absolute inset-0">
          {(["a", "b"] as const).map((peek) =>
            pictures[peek].map((image, index) => (
              <div key={peek + index} className={`c-media-hub_peek c-media-hub_peek-${peek} c-media-hub_peek-${peek}-${index + 1}`}>
                <Media image={image} className="size-full" sizes="(min-width: 1000px) 100px, 90px" />
              </div>
            )),
          )}
        </div>
        <div className="c-media-hub_front absolute inset-0">
          <svg className="size-full" viewBox="0 0 846 561" fill="none">
            <defs>
              <linearGradient id="media-hub-folder" x1="417" y1="111" x2="417" y2="550" gradientUnits="userSpaceOnUse">
                <stop stopColor="var(--media-hub-folder-light)" />
                <stop offset="1" stopColor="var(--media-hub-folder)" />
              </linearGradient>
            </defs>
            <rect x="84" y="111" width="669" height="439" rx="36" fill="url(#media-hub-folder)" />
          </svg>
        </div>
      </div>
    </div>
  );
}
