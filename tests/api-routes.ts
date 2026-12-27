import { globSync } from "node:fs";
import path from "node:path";
import type { z } from "zod";
import type { Access } from "@/lib/server/http";
import type { Limit } from "@/lib/server/limits";

/** What route() of lib/server/http.ts attaches to every handler */
type Spec = {
  name: string;
  about: string;
  access: Access;
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
  limits?: Limit[];
  maxBody?: number;
  isOnce?: boolean;
};
type Handler = ((request: Request, segment?: { params: Promise<Record<string, string>> }) => Promise<Response>) & { spec: Spec };

export const methods = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];
/** What a route file may export besides its handlers: settings of Next.js */
const settings = ["maxDuration", "dynamic", "runtime"];

/** Every handler under app/api/v1, found on the disk, so that a new one cannot be forgotten */
export async function apiRoutes() {
  const routes: { file: string; path: string; method: string; handler: Handler }[] = [];
  for (const file of globSync("app/api/v1/**/route.ts").sort()) {
    const exported = (await import(path.resolve(file))) as Record<string, unknown>;
    for (const [name, value] of Object.entries(exported)) {
      if (settings.includes(name)) continue;
      const address = path
        .dirname(file)
        .replace(/^app/, "")
        .replaceAll(/\[(\w+)\]/g, "{$1}");
      routes.push({ file, path: address, method: name, handler: value as Handler });
    }
  }
  return routes;
}
