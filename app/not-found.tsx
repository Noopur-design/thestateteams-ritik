import { SitePage } from "@/components/SitePage";
import { pages } from "@/lib/site";

export default function NotFound() {
  return (
    <>
      <title>Page not found</title>
      <SitePage page={pages()["/404"]} />
    </>
  );
}
