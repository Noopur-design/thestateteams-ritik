import { homeMedia } from "@/content/media";
import { RatioSwitcher } from "./format-crop/RatioSwitcher";

/** Shows a picture being cropped to different shapes. Not on small screens. */
export function FormatCrop() {
  return (
    <div className="container-sm my-fluid-4xl">
      <RatioSwitcher image={homeMedia.reframe} />
    </div>
  );
}
