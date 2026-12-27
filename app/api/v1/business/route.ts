import { READS } from "@/lib/server/data/lists";
import { readBusiness } from "@/lib/server/data/office";
import { route } from "@/lib/server/http";

export const GET = route(
  { name: "business.read", about: "Our own details on quotations and invoices", access: { area: "office" }, limits: READS },
  async ({ db }) => {
    const { details, version } = await readBusiness(db);
    return { ...details, version };
  },
);
