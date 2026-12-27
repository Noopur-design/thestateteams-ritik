import { z } from "zod";
import { listRoute } from "@/lib/server/data/lists";
import { listVersions } from "@/lib/server/data/site";
import { pageQuery } from "@/lib/server/http";

export const GET = listRoute({
  name: "versions.list",
  about: "The published versions of the website, the newest first",
  area: "system",
  // Each one has the whole website in it, so a page is small
  query: pageQuery.extend({ limit: z.coerce.number().int().min(1).max(10).default(10) }),
  read: listVersions,
});
