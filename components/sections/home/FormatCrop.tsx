import { getImage } from "@/lib/images";
import { RatioSwitcher } from "./format-crop/RatioSwitcher";

/** Shows a picture being cropped to different shapes. Not on small screens. */
export function FormatCrop() {
  return (
    <div className="container-sm my-fluid-4xl">
      <RatioSwitcher image={getImage("1792593313-resize-ai.webp")} />
    </div>
  );
}
