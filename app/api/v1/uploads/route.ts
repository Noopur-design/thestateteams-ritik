import { randomBytes } from "node:crypto";
import { z } from "zod";
import { isUploadType, sizeProblem, uploadTypes, WRONG_TYPE } from "@/lib/cms/upload-rules";
import { sql } from "@/lib/server/db";
import { invalid, tooMany } from "@/lib/server/errors";
import { reply, route } from "@/lib/server/http";
import { storage } from "@/lib/server/storage";

/** What one account may start in 24 hours */
const MOST_FILES = 300;
const MOST_BYTES_A_DAY = 5e9;

export const POST = route(
  {
    name: "uploads.start",
    about: "Announces a file and answers how to send it: straight to the storage, or to uploads/{id}/file",
    access: { area: "site", write: true },
    limits: [{ by: "user", max: 60, per: 60 }],
    isOnce: true,
    body: z.strictObject({ name: z.string().trim().min(1).max(200), mime: z.string().max(100), size: z.int().min(0) }),
  },
  async ({ body: { name, mime, size }, user, db }) => {
    if (!isUploadType(mime)) throw invalid(WRONG_TYPE);
    const problem = sizeProblem(mime, size);
    if (problem) throw invalid(problem);
    const today = await db.first<{ files: number; bytes: number }>(sql`
      select count(*) as files, coalesce(sum(size), 0) as bytes from uploads where user_id = ${user.id} and created_at > now() - interval '1 day'`);
    if (today!.files >= MOST_FILES || today!.bytes + size > MOST_BYTES_A_DAY)
      throw tooMany(3600, "You have uploaded a lot in the last 24 hours. Please go on tomorrow, or put large videos on YouTube and add the link.");
    const path = `${randomBytes(16).toString("hex")}.${uploadTypes[mime]}`;
    const row = await db.first<{ id: string }>(sql`
      insert into uploads (path, name, mime, size, user_id) values (${path}, ${name}, ${mime}, ${size}, ${user.id}) returning id`);
    return reply(await storage().ticket({ id: row!.id, path, mime, size }), { status: 201 });
  },
);
