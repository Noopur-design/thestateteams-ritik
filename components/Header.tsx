import { read } from "@/lib/site";

/** The shared top menu (content/header.html) with the current section highlighted. */
export function Header({ current }: { current: number }) {
  let i = -1;
  const html = read("header.html").replace(/<li class="(c-menu-desktop_item[^"]*)"([^>]*)>/g, (li, cls, rest) =>
    ++i === current ? `<li class="${cls} is-current"${rest} aria-current="page">` : li,
  );
  return <c-header class="c-header" role="banner" dangerouslySetInnerHTML={{ __html: html }} />;
}
