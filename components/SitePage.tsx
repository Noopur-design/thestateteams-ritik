import { read, type PageInfo } from "@/lib/site";
import { Header } from "./Header";
import { Preloader } from "./Preloader";

/** Lays out one page: intro, top menu, page content, footer, then the site's own scripts. */
export function SitePage({ page }: { page: PageInfo }) {
  const html = read(page.file).replace("<!--site-footer-->", () => read("footer.html"));
  return (
    <>
      {page.links.map((href) => (
        // No `precedence`: that would hoist it above the @layer order set in the layout and break the styling
        <link key={href} rel="stylesheet" href={href} />
      ))}
      {page.styles.map((id) => (
        <style key={id} dangerouslySetInnerHTML={{ __html: read(`styles/${id}.css`) }} />
      ))}
      <Preloader />
      <Header current={page.nav} />
      <div data-router-container="" className="flex w-full flex-col" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
