/** A video clip: a file (`src`), or a video on YouTube (`youtube`, its id) */
export type VideoData = ({ src: string; youtube?: undefined } | { youtube: string; src?: undefined }) & {
  /** Still picture shown until the video plays, best its first frame */
  poster?: string;
  /** What it shows. Only where the clip is the content, not next to a text that says the same. */
  alt?: string;
  width: number;
  height: number;
};
