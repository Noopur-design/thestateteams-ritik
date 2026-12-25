import { site } from "@/content/site";

/** The logo in the header. The file and its size are set in content/site.ts. */
export const Logo = () => (
  // An SVG with a small twinkle in it, which next/image would freeze
  // eslint-disable-next-line @next/next/no-img-element
  <img src={site.logo.src} alt="" width={site.logo.width} height={site.logo.height} className="block w-auto max-lg:h-7.5 lg:h-10" />
);
