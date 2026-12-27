import { z } from "zod";
import { isLive } from "@/lib/server/env";
import { ApiError, tooMany } from "@/lib/server/errors";
import { ipOf, route } from "@/lib/server/http";
import { log } from "@/lib/server/log";

const TIMEOUT = 8_000;
const MOST_BYTES = 64 * 1024;
/** Questions of one person in a minute */
const MOST = 60;

const query = z.strictObject({ id: z.string().regex(/^[\w-]{11}$/, "This is not a YouTube link.") });
const video = z.object({ title: z.string(), author_name: z.string().default("") });

async function readSmall(response: Response) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of (response.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > MOST_BYTES) throw new Error("The answer is too large");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
}

/** Asks YouTube itself. Its address is fixed, and only the 11 characters of a video come from outside. */
async function ask(id: string) {
  let status: number | undefined;
  try {
    const response = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, {
      signal: AbortSignal.timeout(TIMEOUT),
      redirect: "error",
      cache: "no-store",
    });
    status = response.status;
    if (response.ok) {
      const { title, author_name: author } = video.parse(await readSmall(response));
      return { title: title.slice(0, 200), author: author.slice(0, 200) };
    }
  } catch (error) {
    log.warn("YouTube could not be asked about a video", { error });
  }
  // YouTube says 400 or 404 for a video it does not have, 401 or 403 for one that it does not hand out
  if (status === 400 || status === 404) throw new ApiError(404, "video_missing", "YouTube has no video at this link. It may have been deleted.");
  if (status === 401 || status === 403)
    throw new ApiError(
      422,
      "video_private",
      "This video is private or cannot be shown on other sites. In YouTube Studio, make it public or unlisted and allow embedding.",
    );
  throw new ApiError(502, "youtube_silent", "YouTube did not answer. You can still add the video and type the title yourself.");
}

const live = route(
  { name: "youtube.title", about: "The title and the channel of a YouTube video", access: "session", limits: [{ by: "user", max: MOST, per: 60 }], query },
  ({ query: { id } }) => ask(id),
);

/** How often each address has asked in this minute */
const asked = new Map<string, number>();
let minute = 0;

/** The demo has no database and no accounts, so it counts in the memory of this server */
async function demo(request: Request) {
  try {
    const now = Math.floor(Date.now() / 60_000);
    if (now !== minute) asked.clear();
    minute = now;
    const ip = ipOf(request);
    asked.set(ip, (asked.get(ip) ?? 0) + 1);
    if (asked.get(ip)! > MOST) throw tooMany(60);
    const { success, data } = query.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    if (!success) throw new ApiError(422, "invalid", "This is not a YouTube link.");
    return Response.json({ data: await ask(data.id) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const { status, code, message, extra } = error instanceof ApiError ? error : new ApiError(500, "internal", "Something went wrong. Please try again.");
    return Response.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store", ...extra.headers } });
  }
}

export const GET = Object.assign((request: Request) => (isLive() ? live(request) : demo(request)), { spec: live.spec });
