import { listRoute } from "@/lib/server/data/lists";
import { listLeads } from "@/lib/server/data/office";

export const GET = listRoute({ name: "enquiries.list", about: "The enquiries, the newest first", area: "office", read: listLeads });
