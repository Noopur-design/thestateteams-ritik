import { listRoute } from "@/lib/server/data/lists";
import { listPapers } from "@/lib/server/data/office";

export const GET = listRoute({
  name: "papers.list",
  about: "Quotations and invoices with their items and payments, the newest first",
  area: "office",
  read: listPapers,
});
