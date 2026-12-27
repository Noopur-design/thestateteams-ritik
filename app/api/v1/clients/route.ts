import { listRoute } from "@/lib/server/data/lists";
import { listClients } from "@/lib/server/data/office";

export const GET = listRoute({ name: "clients.list", about: "The clients, the newest first", area: "office", read: listClients });
