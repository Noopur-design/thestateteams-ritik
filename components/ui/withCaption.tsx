import { Caption } from "./Caption";
import type { CaptionColor } from "./caption-colors";

/** Turns "Every episode into *clips*." into a title with the word between stars marked */
export const withCaption = (text: string, color?: CaptionColor) =>
  text.split("*").map((part, i) =>
    i % 2 ? (
      <Caption key={part} color={color}>
        {part}
      </Caption>
    ) : (
      part
    ),
  );
