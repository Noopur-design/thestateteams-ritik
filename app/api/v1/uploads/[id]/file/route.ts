import { z } from "zod";
import { env } from "@/lib/server/env";
import { sql } from "@/lib/server/db";
import { conflict, notFound } from "@/lib/server/errors";
import { route } from "@/lib/server/http";
import { receive } from "@/lib/server/storage/local";

export const PUT = route(
  {
    name: "uploads.file",
    about: "Takes the bytes of an announced file as the body. Only without Vercel Blob.",
    access: { area: "site", write: true },
    limits: [{ by: "user", max: 60, per: 60 }],
    params: z.strictObject({ id: z.uuid() }),
  },
  async ({ request, params: { id }, user, db }) => {
    if (env.blobToken) throw notFound("Files go straight to the storage.");
    const upload = await db.first<{ path: string; size: number; status: string }>(sql`
      select path, size, status from uploads where id = ${id} and user_id = ${user.id}`);
    if (!upload) throw notFound("This upload does not exist any more. Please start again.");
    if (upload.status !== "pending") throw conflict("This file has arrived already.");
    await receive(upload.path, request.body, upload.size);
  },
);
