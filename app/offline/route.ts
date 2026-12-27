import { linksOf } from "@/lib/cms/links";
import type { SiteDoc } from "@/lib/cms/types";
import { getSite } from "@/lib/server/site/published";

/** In seconds. Search engines come back later and keep our pages in their results. */
const RETRY_AFTER = 600;

const signs: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = (text: string) => text.replace(/[&<>"']/g, (sign) => signs[sign]);

/**
 * What everybody gets while the kill switch is on, see proxy.ts. It looks like components/cms/OfflinePage.tsx, but a page of React
 * cannot answer with 503, and this one also works when nothing else does.
 */
const page = (site: SiteDoc) => {
  const { name, contact, switches } = site;
  const { whatsappLink, phoneLink } = linksOf(site);
  const title = escape(switches.offlineTitle);
  return `<!doctype html>
<html lang="en-IN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title.replaceAll("*", "")}</title>
<link rel="icon" href="/assets/brand/icon.svg">
<style>
@font-face { font-family: Outfit; src: url(/assets/brand/outfit.woff2) format("woff2"); font-weight: 400 700; font-display: swap }
* { box-sizing: border-box; margin: 0 }
body { display: flex; min-height: 100dvh; flex-direction: column; align-items: center; justify-content: center; gap: 24px; padding: 64px 24px; background: #0d2e30; color: #fff; font-family: Outfit, sans-serif; text-align: center; -webkit-font-smoothing: antialiased }
i { width: 112px; aspect-ratio: 1.66; background: #4be06a; mask: url(/assets/brand/mark.svg) center / contain no-repeat }
h1 { font-size: clamp(2rem, 1.35rem + 2.7vw, 4.5rem); line-height: 1.04; letter-spacing: -0.03em; text-wrap: balance }
mark { position: relative; z-index: 0; display: inline-block; padding-inline: 0.14em; background: none; color: #0d2e30; white-space: nowrap }
mark::before { position: absolute; inset: 0.06em 0 -0.09em; z-index: -1; border-radius: 0.16em; background: #4be06a; content: "" }
p { max-width: 42ch; color: #a5b3b4; font-size: clamp(1.1875rem, 1.1078rem + 0.3268vw, 1.5rem); line-height: 1.35; letter-spacing: -0.02em; text-wrap: pretty }
nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 8px }
a { display: inline-flex; min-height: 52px; align-items: center; padding-inline: 28px; border-radius: 99px; background: #fff; color: #0d2e30; font-size: 17px; font-weight: 500; text-decoration: none }
.chat { background: #4be06a }
small { margin-top: 32px; color: #a5b3b4; font-size: 15px }
</style>
<body>
<i></i>
<h1>${title.replace(/\*(.+?)\*/g, "<mark>$1</mark>")}</h1>
<p>${escape(switches.offlineText)}</p>
<nav>${whatsappLink() && `<a class="chat" href="${escape(whatsappLink())}">WhatsApp</a>`}${phoneLink && `<a href="${escape(phoneLink)}">Call ${escape(contact.phone)}</a>`}</nav>
<small>${escape(name)}</small>
</body>
</html>`;
};

export const GET = async () =>
  new Response(page(await getSite()), {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Retry-After": String(RETRY_AFTER), "Cache-Control": "no-store" },
  });
