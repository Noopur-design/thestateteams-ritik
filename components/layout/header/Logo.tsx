import { site } from "@/content/site";

/** The CB mark plus the ClipBomber wordmark. Sized to the header; swap the file in content/site.ts. */
export const Logo = () => (
  <span className="flex items-center gap-2 text-forest-500 lg:gap-2.5">
    {/* The logo is a raster with soft edges, so next/image is skipped to avoid re-encoding */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={site.logo.src} alt="" width={site.logo.width} height={site.logo.height} className="block w-auto max-lg:h-7.5 lg:h-9.5" />
    <span className="font-bold leading-none tracking-[-0.02em] max-lg:text-[1.15rem] lg:text-[1.5rem]">ClipBomber</span>
  </span>
);
