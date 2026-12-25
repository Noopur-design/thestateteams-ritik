import { read } from "@/lib/site";

/** The animated logo intro. It plays once per browser tab, then is skipped. */
export function Preloader() {
  return (
    <c-preloader
      class="c-preloader"
      data-orientation="landscape"
      data-lenis-prevent="true"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: read("preloader.html") }}
    />
  );
}
