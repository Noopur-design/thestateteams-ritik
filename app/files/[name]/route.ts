import { isLive } from "@/lib/server/env";
import { serve } from "@/lib/server/storage/local";

/** Uploaded files, where they are kept in a folder. With Vercel Blob they come from there. */
export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  // The demo keeps its files in the browser
  if (!isLive()) return new Response("Not found", { status: 404 });
  return serve(request, (await params).name);
}
export { GET as HEAD };
