import type { ImageData, VideoData } from "@/lib/types";

/**
 * Every picture and clip on the site, in one place.
 *
 * TODO: they are all PLACEHOLDERS, drawn for these spots in the colours of the site. To replace one with the real thing:
 *
 *   1. Give your file the same shape (the sizes are below) and put it in the same folder in public/assets/.
 *   2. Same file name: nothing else to do. New file name: change it below.
 *
 * Clips are silent MP4 files (H.264) that loop, with a JPG of their first frame next to them under the same name.
 * Keep them short and small: under 1 MB is best. For long videos, use a video service: { id: "<Mux playback id>", … }.
 */
const image = (name: string, width: number, height: number, alt = ""): ImageData => ({ src: `/assets/${name}`, alt, width, height });
const clip = (name: string, width: number, height: number): VideoData => ({
  src: `/assets/${name}.mp4`,
  poster: `/assets/${name}.jpg`,
  width,
  height,
});

const numbered = <T>(count: number, make: (number: string) => T) => Array.from({ length: count }, (_, i) => make(String(i + 1).padStart(2, "0")));

/** The four slides at the top of the home page. 9:16, and the slide in front plays. Folder: public/assets/hero */
export const heroMedia = {
  style: image("hero/story-1-style.webp", 1000, 1750),
  prompt: clip("hero/story-2-prompt", 720, 1280),
  /** The same clip four times: without captions, and with three caption styles. They play in step, so keep them equally long. */
  captions: [0, 1, 2, 3].map((i) => clip(`hero/story-3-captions-${i}`, 720, 1280)),
  gaming: clip("hero/story-4-gaming", 720, 1280),
};

/** The other sections of the home page. Folder: public/assets/home */
export const homeMedia = {
  /** Behind the template that a picture is dropped on */
  template: clip("home/template", 1088, 852),
  layers: {
    text: image("home/layer-text.webp", 120, 120),
    headphones: image("home/layer-headphones.webp", 128, 128),
    microphone: image("home/layer-microphone.webp", 128, 128),
    logo: image("home/layer-logo.webp", 128, 128),
  },
  /** Step 1: the finished clip that appears after the recordings are dropped */
  upload: clip("home/upload", 720, 876),
  /** Step 2: one longer recording, cut into the chapters listed in VideoSplitter.tsx */
  splitter: clip("home/splitter", 1200, 900),
  chapters: [1, 2, 3, 4].map((i) => image(`home/splitter-${i}.webp`, 240, 240)),
  /** Step 3: cropped to 16:9, 4:5 and 9:16, so keep the subject in the middle */
  reframe: image("home/reframe.webp", 1600, 1010),
  /** Behind the titles in the small design editor */
  designs: [1, 2, 3].map((i) => image(`home/design-${i}.webp`, 1452, 1126)),
  /** A picture with a see-through hole where the screen is, and the clip that plays in it */
  phone: image("home/phone.webp", 1092, 1286),
  phoneScreen: clip("home/phone-screen", 430, 932),
  /** One recording that becomes five clips */
  oneVideo: clip("home/one-video", 1280, 720),
};

/**
 * One set for each service. Folder: public/assets/services
 * hero: top of the service page. cover: cards and menu. sample: a finished 9:16 clip.
 */
const service = (slug: string) => ({
  hero: clip(`services/${slug}-hero`, 1200, 902),
  cover: image(`services/${slug}-cover.webp`, 900, 750),
  sample: clip(`services/${slug}`, 720, 1280),
});
export const serviceMedia = {
  podcast: service("podcast-clipping"),
  talkingHead: service("talking-head-clipping"),
  interview: service("interview-clipping"),
  gaming: service("gaming-clipping"),
  educational: service("educational-clipping"),
  business: service("business-clipping"),
  livestream: service("livestream-clipping"),
};

/** One sample clip for each editing style, 4:5. Folder: public/assets/styles */
export const styleMedia = {
  clean: clip("styles/clean", 720, 900),
  dynamic: clip("styles/dynamic", 720, 900),
  story: clip("styles/story", 720, 900),
};

/** Pictures of how the work is done, used on several pages. Folder: public/assets/workflow */
export const workflowMedia = {
  upload: image("workflow/upload.webp", 900, 750, "A podcast, an interview and a livestream recording being uploaded"),
  analysis: image("workflow/analysis.webp", 900, 750, "A transcript with the strongest lines marked, next to the clip made from them"),
  styles: image("workflow/styles.webp", 900, 750, "The same content in three editing styles"),
  formats: image("workflow/formats.webp", 900, 750, "One frame in landscape, portrait and vertical format"),
  library: image("workflow/library.webp", 900, 750, "A batch of finished clips in one overview"),
  delivery: image("workflow/delivery.webp", 900, 750, "A checklist for captions, framing, audio levels and export next to a finished clip"),
  brand: image("workflow/brand.webp", 900, 750, "Fonts, colors and logo of a brand next to a clip in that style"),
};

/** The wall of clips that packs itself into a folder: 16 pictures of different heights. Folder: public/assets/portfolio */
const clipHeights = [640, 799, 797, 790, 803, 725, 799, 640, 790, 799, 583, 725, 640, 799, 725, 803];
export const portfolioMedia = clipHeights.map((height, i) => image(`portfolio/clip-${String(i + 1).padStart(2, "0")}.webp`, 640, height));

/** The brand kit in the yellow panel, square. Folder: public/assets/style-kit */
export const styleKitMedia = {
  photos: numbered(10, (n) => image(`style-kit/photo-${n}.webp`, 400, 400)),
  graphics: numbered(12, (n) => image(`style-kit/graphic-${n}.webp`, 400, 400)),
  overlays: numbered(8, (n) => image(`style-kit/overlay-${n}.webp`, 453, 453)),
};
