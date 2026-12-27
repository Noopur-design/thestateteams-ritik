import { ApiFailure } from "@/lib/admin/api";

/** What the browser can tell about a file before it is uploaded */
export type FileFacts = {
  width: number;
  height: number;
  duration?: number;
  hasSound?: boolean;
  /** Many computers and Android phones cannot play this format */
  isHevc?: boolean;
};

export class ReadError extends Error {}
/** What to say about a failure. Only our own errors and those of our server are written for people. */
export const reasonOf = (error: unknown, otherwise: string) => ((error instanceof ReadError || error instanceof ApiFailure) && error.message) || otherwise;

const PATIENCE = 20_000;
const FRAMES = 6;
/** The longest side of a thumbnail, in pixels */
const MOST_PIXELS = 1280;

const patient = <T>(work: Promise<T>) =>
  Promise.race([
    work,
    new Promise<never>((_, reject) => window.setTimeout(() => reject(new ReadError("Reading this file took too long. Please try it again.")), PATIENCE)),
  ]);
const once = (element: HTMLVideoElement, event: string) =>
  new Promise<void>((resolve, reject) => {
    element.addEventListener(event, () => resolve(), { once: true });
    element.addEventListener("error", () => reject(new ReadError()), { once: true });
  });
const wait = (time: number) => new Promise<void>((resolve) => window.setTimeout(resolve, time));

/** Pictures and videos by their type, or by the end of the name where the device does not tell the type */
export const kindOf = ({ type, name }: File): "file" | "image" | null => {
  if (/^video\/(mp4|quicktime|webm|x-m4v)$/.test(type) || (!type && /\.(mp4|m4v|mov|webm)$/i.test(name))) return "file";
  if (/^image\/(jpeg|png|webp|avif|gif)$/.test(type) || (!type && /\.(jpe?g|png|webp|avif|gif)$/i.test(name))) return "image";
  return null;
};

/** "IMG_1234 final-cut.mp4" becomes "IMG 1234 final cut" */
export const titleFrom = (name: string) => {
  const text = name
    .replace(/\.\w{2,4}$/, "")
    .replace(/[_\-.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text ? text[0].toUpperCase() + text.slice(1) : "Video";
};

const text = async (part: Blob) => new TextDecoder("latin1").decode(await part.arrayBuffer());

/** Looks into the file itself for its sound track and format. Browsers do not tell this in a reliable way. */
async function tracksOf(file: Blob): Promise<Pick<FileFacts, "hasSound" | "isHevc">> {
  const start = await text(file.slice(0, 4096));
  // WebM starts with this sign and lists its tracks at the beginning
  if (start.startsWith("\x1aEß£")) return { hasSound: /A_(OPUS|VORBIS)/.test(await text(file.slice(0, 500_000))) };
  if (start.slice(4, 8) !== "ftyp" && !/^(moov|mdat|wide|free)$/.test(start.slice(4, 8))) return {};
  // MP4 and MOV are a row of boxes: four bytes of size, four letters of name. The box "moov" describes the tracks.
  for (let at = 0; at + 8 <= file.size;) {
    const head = new DataView(await file.slice(at, at + 16).arrayBuffer());
    const name = await text(file.slice(at + 4, at + 8));
    let size = head.getUint32(0);
    if (size === 1 && head.byteLength === 16) size = Number(head.getBigUint64(8));
    if (size === 0) size = file.size - at;
    if (size < 8) break;
    if (name === "moov") {
      const tracks = await text(file.slice(at, at + size));
      return { hasSound: /hdlr[\s\S]{8}soun/.test(tracks), isHevc: /hvc1|hev1/.test(tracks) };
    }
    at += size;
  }
  return {};
}

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new ReadError())), "image/jpeg", 0.84));

function draw(source: CanvasImageSource, width: number, height: number) {
  const scale = Math.min(1, MOST_PIXELS / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d")!;
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

/** Whether a frame is all black, or nearly: many videos fade in */
function isDark({ canvas, context }: ReturnType<typeof draw>) {
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const STEP = 4 * 97;
  let sum = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += STEP) {
    sum += data[i] + data[i + 1] + data[i + 2];
    count += 3;
  }
  return sum / count < 14;
}

/** A video that is open for reading, and has to be closed again */
async function open(url: string) {
  const video = document.createElement("video");
  // Without this, a browser does not hand out pictures of a video that lies on another server
  if (url.startsWith("https:")) video.crossOrigin = "anonymous";
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  const close = () => {
    video.removeAttribute("src");
    video.load();
  };
  try {
    const isLoaded = once(video, "loadeddata");
    video.src = url;
    video.load();
    await patient(isLoaded);
    if (!video.videoWidth) throw new ReadError();
    return { video, close };
  } catch (error) {
    close();
    if (error instanceof ReadError && error.message) throw error;
    throw new ReadError("This browser cannot play this video. Export it as MP4 with H.264 and AAC, which plays everywhere, and choose the new file.");
  }
}

async function goTo(video: HTMLVideoElement, time: number) {
  const isThere = once(video, "seeked");
  video.currentTime = time;
  await patient(isThere);
  // The picture can arrive a moment after the jump
  await Promise.race([new Promise<void>((resolve) => video.requestVideoFrameCallback?.(() => resolve())), wait(120)]);
}

export type Frames = {
  /** Moments of the video as pictures */
  frames: Blob[];
  /** The first one that is not black */
  best: number;
};

async function framesFrom(video: HTMLVideoElement, onProgress: (part: number) => void): Promise<Frames> {
  const frames: Blob[] = [];
  let best = -1;
  // iPads hand out pictures only after the video has played once
  await Promise.race([video.play().catch(() => undefined), wait(600)]);
  video.pause();
  for (let i = 0; i < FRAMES; i++) {
    await goTo(video, Math.min((video.duration * i) / FRAMES + 0.02, Math.max(0, video.duration - 0.05)));
    const picture = draw(video, video.videoWidth, video.videoHeight);
    if (best < 0 && !isDark(picture)) best = i;
    frames.push(await toBlob(picture.canvas));
    onProgress((i + 1) / FRAMES);
  }
  return { frames, best: Math.max(0, best) };
}

/** The size, length and sound of a video, and some of its moments to choose the thumbnail from */
export async function readVideo(file: File, onProgress: (part: number) => void): Promise<FileFacts & Frames> {
  const url = URL.createObjectURL(file);
  try {
    const { video, close } = await open(url);
    try {
      // Recordings of a browser do not know their length before the end was reached once
      if (!Number.isFinite(video.duration)) await goTo(video, 1e7);
      onProgress(0.1);
      const facts = { width: video.videoWidth, height: video.videoHeight, duration: Math.round(video.duration * 10) / 10, ...(await tracksOf(file)) };
      return { ...facts, ...(await framesFrom(video, (part) => onProgress(0.1 + part * 0.9))) };
    } finally {
      close();
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Moments of a video that is already in the library */
export async function readFrames(url: string, onProgress: (part: number) => void) {
  const { video, close } = await open(url);
  try {
    return await framesFrom(video, onProgress);
  } finally {
    close();
  }
}

async function openPicture(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode().catch(() => {
    throw new ReadError("This browser cannot open this picture. Save it as JPG, PNG or WebP and try again.");
  });
  return image;
}

export async function readPicture(file: Blob): Promise<FileFacts> {
  const url = URL.createObjectURL(file);
  try {
    const { naturalWidth: width, naturalHeight: height } = await openPicture(url);
    return { width, height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** A picture in the size of a thumbnail, so that a photo from a camera does not slow down the page */
export async function toThumbnail(file: Blob) {
  const url = URL.createObjectURL(file);
  try {
    const image = await openPicture(url);
    return await toBlob(draw(image, image.naturalWidth, image.naturalHeight).canvas);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** The size of a picture on another site, or null if there is none */
export const pictureSize = (url: string) =>
  new Promise<{ width: number; height: number } | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => resolve(null);
    image.src = url;
  });
