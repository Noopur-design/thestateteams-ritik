import { STATUS_CODES } from "node:http";
import { expect, test } from "vitest";
import { z } from "zod";
import { canOpen, canWrite } from "@/lib/admin/policy";
import type { Role } from "@/lib/admin/types";
import type { Access } from "@/lib/server/http";
import { apiRoutes } from "./api-routes";

type Schema = Record<string, unknown> & { properties?: Record<string, unknown>; required?: string[] };
const schemaOf = (type: z.ZodType): Schema => {
  const { $schema: _, ...schema } = z.toJSONSchema(type, { io: "input", unrepresentable: "any" });
  return schema;
};
const parametersOf = (type: z.ZodType | undefined, place: "path" | "query") => {
  const { properties = {}, required = [] } = type ? schemaOf(type) : {};
  return Object.entries(properties).map(([name, schema]) => ({ name, in: place, required: place === "path" || required.includes(name), schema }));
};

const roles: Role[] = ["owner", "editor", "accounts", "viewer"];
const whoMay = (access: Access) => {
  if (typeof access === "object") {
    const may = access.write ? canWrite : canOpen;
    return `For: ${roles.filter((role) => [access.area].flat().some((area) => may(role, area))).join(", ")}`;
  }
  return {
    public: "For everybody",
    pending: "After the password, also before the second step",
    session: "For everybody who is logged in",
    job: "For scheduled jobs",
  }[access];
};

const failure = (status: number) => ({
  description: STATUS_CODES[status],
  content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
});

/** Writes docs/openapi.json with `npm run openapi`, and fails when a route was changed without it */
test("docs/openapi.json is up to date", async () => {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const { path, method, handler } of await apiRoutes()) {
    const { name, about, access, body, query, params, isOnce, limits } = handler.spec;
    const parameters = [
      ...parametersOf(params, "path"),
      ...parametersOf(query, "query"),
      ...(isOnce ? [{ name: "Idempotency-Key", in: "header", required: true, schema: { type: "string", pattern: "^[\\w-]{16,64}$" } }] : []),
    ];
    const limit = limits?.map(({ by, max, per }) => `${max} requests in ${per} seconds for each ${by === "ip" ? "address" : "account"}`);
    const failures = [400, ...(access === "public" ? [] : [401, 403]), ...(params ? [404] : []), 409, 422, 429, 500, 503];
    (paths[path] ??= {})[method.toLowerCase()] = {
      operationId: name,
      summary: about,
      description: [whoMay(access), ...(limit ?? [])].join(". "),
      tags: [path.split("/")[3]],
      ...(access !== "public" && { security: [{ session: [] }] }),
      ...(parameters.length && { parameters }),
      ...(body && { requestBody: { required: true, content: { "application/json": { schema: schemaOf(body) } } } }),
      responses: {
        "2XX": { description: "Success", content: { "application/json": { schema: { $ref: "#/components/schemas/Success" } } } },
        ...Object.fromEntries(failures.map((status) => [status, failure(status)])),
      },
    };
  }
  const document = {
    openapi: "3.1.0",
    info: { title: "ClipBomber panel", version: "1", description: "Only for the panel and the website themselves. Written by npm run openapi, not by hand." },
    servers: [{ url: "/" }],
    paths,
    components: {
      securitySchemes: { session: { type: "apiKey", in: "cookie", name: "__Host-clipbomber" } },
      schemas: {
        Success: {
          type: "object",
          required: ["data"],
          properties: { data: {}, meta: { type: "object", properties: { next: { type: ["string", "null"], description: "The cursor of the next page" } } } },
        },
        Error: {
          type: "object",
          required: ["error"],
          properties: {
            error: {
              type: "object",
              required: ["code", "message", "requestId"],
              properties: {
                code: { type: "string" },
                message: { type: "string" },
                fields: { type: "object", additionalProperties: { type: "string" } },
                details: {},
                requestId: { type: "string" },
              },
            },
          },
        },
      },
    },
  };
  await expect(`${JSON.stringify(document, null, 2)}\n`).toMatchFileSnapshot("../docs/openapi.json");
});
