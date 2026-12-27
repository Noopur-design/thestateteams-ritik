import { NextResponse, type NextRequest } from "next/server";
import { contentPolicy } from "@/lib/security-headers";
import { isLive } from "@/lib/server/env";

/** Runs before every page and every route of the API. Without a database it only sets headers. */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const headers = new Headers(request.headers);
  // Next.js takes a nonce for its scripts from here. One from a visitor would end up in the cached page of everybody.
  headers.delete("Content-Security-Policy");
  headers.delete("Content-Security-Policy-Report-Only");
  // One id for everything that this request causes, in the answer and in the logs. What a visitor sends as theirs is replaced.
  const requestId = crypto.randomUUID();
  headers.set("X-Request-Id", requestId);

  const isPanel = /^\/admin(\/|$)/.test(pathname);
  // robots.txt and the sitemap have a dot in their name. Search engines go on reading them.
  const isPage = !isPanel && !/^\/api\/|\.\w+$/.test(pathname);
  let response: NextResponse;
  if (isPage && isLive() && (await isClosed(request))) {
    response = NextResponse.rewrite(new URL("/offline", request.url), { request: { headers } });
  } else {
    const policy = isPanel ? contentPolicy(btoa(crypto.randomUUID())) : undefined;
    // Next.js reads the nonce from here and puts it on its scripts
    if (policy) headers.set("Content-Security-Policy", policy);
    response = NextResponse.next({ request: { headers } });
    if (policy) response.headers.set("Content-Security-Policy", policy);
  }
  response.headers.set("X-Request-Id", requestId);
  return response;
}

/** Loaded only where there is a database */
const isClosed = async (request: NextRequest) => (await import("@/lib/server/site/kill-switch")).isClosedFor(request);

export const config = {
  matcher: [
    // Not for files. What passes here is kept in memory and cut off after 100 KB, see next.config.ts. So the two routes that take more
    // are left out as well: they look at the login before they read anything.
    "/((?!_next/|site-state$|assets/|images/|rive/|files/|favicon\\.ico|api/v1/uploads/[^/]+/file|api/v1/changes$).*)",
  ],
};
