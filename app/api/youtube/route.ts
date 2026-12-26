const TIMEOUT = 8_000;

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** The title of a YouTube video, for the upload window of the admin panel: GET /api/youtube?id=<id> */
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^[\w-]{11}$/.test(id)) return fail(400, "This is not a YouTube link.");
  try {
    const response = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, {
      signal: AbortSignal.timeout(TIMEOUT),
      cache: "no-store",
    });
    // YouTube says 400 or 404 for a video it does not have, 401 or 403 for one that it does not hand out
    if (response.status === 400 || response.status === 404) return fail(404, "YouTube has no video at this link. It may have been deleted.");
    if (response.status === 401 || response.status === 403)
      return fail(403, "This video is private or cannot be shown on other sites. In YouTube Studio, make it public or unlisted and allow embedding.");
    if (!response.ok) throw new Error(`YouTube answered with ${response.status}`);
    const { title, author_name: author, width, height } = await response.json();
    return Response.json({ title, author, width, height });
  } catch (error) {
    console.error("YouTube could not be asked about a video.", error);
    return fail(502, "YouTube did not answer. You can still add the video and type the title yourself.");
  }
}
