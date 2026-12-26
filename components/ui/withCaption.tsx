import { Caption } from "./Caption";

/** Turns "Every episode into *clips*." into a title with the word between stars marked */
export const withCaption = (text: string) =>
  text.split("*").map((part, i) =>
    i % 2 ? (
      <Caption key={part}>
        {part}
      </Caption>
    ) : (
      part
    ),
  );
