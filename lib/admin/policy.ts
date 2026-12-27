import type { Area, Role } from "./types";

/** What each role may open. The server checks it for every request (lib/server/http.ts), the panel only hides what would be refused. */
const areas: Record<Role, Area[]> = { owner: ["site", "office", "system"], editor: ["site"], accounts: ["office"], viewer: ["site", "office", "system"] };
export const canOpen = (role: Role, area: Area) => areas[role].includes(area);
export const canWrite = (role: Role, area: Area) => role !== "viewer" && canOpen(role, area);
