/** What may be uploaded to the storage of the site. The panel says it before sending, and the server checks the file that has arrived. */

/** In bytes */
export const MOST_BYTES = { video: 300e6, image: 10e6 };

/** The types with the ending of their files. Never SVG or HTML: a browser would run what is written in them. */
export const uploadTypes = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
} as const;
export type UploadType = keyof typeof uploadTypes;
export const isUploadType = (type: string): type is UploadType => Object.hasOwn(uploadTypes, type);

export const WRONG_TYPE = "This is not a video or picture that the site can show. Use MP4, MOV or WebM for videos, and JPG, PNG, WebP or GIF for pictures.";

/** How many bytes from the beginning of a file typeOf() needs */
export const START = 64;
/** The type that a file really has, whatever its name says */
export function typeOf(start: Uint8Array): UploadType | undefined {
  const text = String.fromCharCode(...start.subarray(0, START));
  if (text.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (text.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (/^GIF8[79]a/.test(text)) return "image/gif";
  if (/^RIFF[^]{4}WEBP/.test(text)) return "image/webp";
  // Matroska starts in the same way, and the word tells them apart
  if (text.startsWith("\x1a\x45\xdf\xa3")) return text.includes("webm") ? "video/webm" : undefined;
  // MP4 and MOV are a row of boxes: four bytes of size, four letters of name. The first one names the kind.
  const box = text.slice(4, 8);
  if (box === "ftyp") {
    const brand = text.slice(8, 12);
    if (brand === "qt  ") return "video/quicktime";
    // Pictures (AVIF, HEIC) and music come in the same boxes
    return /^(avi[fs]|he[iv]|mif|msf|miaf|M4[AB] )/.test(brand) ? undefined : "video/mp4";
  }
  // Old MOV files start without that box
  return /^(moov|mdat|wide|free|skip)$/.test(box) ? "video/quicktime" : undefined;
}

const megabytes = (bytes: number) => `${Math.ceil(bytes / 1e6)} MB`;
/** Why a file of this size is refused, or undefined */
export function sizeProblem(type: string, size: number) {
  if (!size) return "This file is empty.";
  const isVideo = type.startsWith("video/");
  const most = isVideo ? MOST_BYTES.video : MOST_BYTES.image;
  if (size <= most) return undefined;
  return `This ${isVideo ? "video" : "picture"} is too large (${megabytes(size)}). The most is ${megabytes(most)}. ${
    isVideo ? "Export it smaller, or put it on YouTube and add the link." : "Save it smaller and try again."
  }`;
}

/** Looks at a file before it is sent */
export async function examine(file: Blob): Promise<{ type: UploadType; problem?: undefined } | { type?: undefined; problem: string }> {
  const type = typeOf(new Uint8Array(await file.slice(0, START).arrayBuffer()));
  // An empty file has no type, but a clearer reason
  const problem = !file.size ? sizeProblem("", 0) : type ? sizeProblem(type, file.size) : WRONG_TYPE;
  return problem || !type ? { problem: problem ?? WRONG_TYPE } : { type };
}

/** What the server answers when an upload starts: the way that the file has to take */
export type Ticket =
  | { id: string; /** Straight to Vercel Blob, with a token for this one file */ way: "blob"; path: string; token: string }
  | { id: string; /** Through our own server */ way: "server" };
