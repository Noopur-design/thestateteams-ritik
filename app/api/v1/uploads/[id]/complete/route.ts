import { z } from "zod";
import { typeOf, WRONG_TYPE } from "@/lib/cms/upload-rules";
import { audit } from "@/lib/server/audit";
import { sql } from "@/lib/server/db";
import { conflict, invalid, notFound } from "@/lib/server/errors";
import { route } from "@/lib/server/http";
import { storage } from "@/lib/server/storage";

export const POST = route(
  {
    name: "uploads.complete",
    about: "Checks a file that has arrived and answers its address. What is no video or picture is deleted.",
    access: { area: "site", write: true },
    limits: [{ by: "user", max: 60, per: 60 }],
    params: z.strictObject({ id: z.uuid() }),
  },
  async ({ params: { id }, user, db, requestId }) => {
    const upload = await db.first<{ path: string; name: string; mime: string; size: number; url: string | null }>(sql`
      select path, name, mime, size, url from uploads where id = ${id} and user_id = ${user.id}`);
    if (!upload) throw notFound("This upload does not exist any more. Please start again.");
    const { path, name, mime, size } = upload;
    // The answer to an earlier request may have been lost
    if (upload.url) return { url: upload.url };

    const files = storage();
    const file = await files.look(path);
    if (!file) throw conflict("The file has not arrived. Please send it again.", "not_arrived");
    const isWrongType = typeOf(file.start) !== mime;
    if (isWrongType || file.size !== size) {
      // The row stays. As long as its token is good, something else could be sent there, and the daily job deletes that too.
      await files.remove([path]);
      await audit(db, {
        area: "site",
        event: "uploads.refused",
        text: `Refused the file "${name}"`,
        user,
        requestId,
        details: { mime, size, found: file.size },
      });
      throw invalid(isWrongType ? WRONG_TYPE : "The file did not arrive completely. Please try again.");
    }
    const url = await files.publish(path);
    await db.transaction(async (db) => {
      const isFirst = await db.run(sql`update uploads set status = 'ready', url = ${url} where id = ${id} and status = 'pending'`);
      if (isFirst)
        await audit(db, { area: "site", event: "uploads.added", text: `Uploaded the file "${name}"`, user, requestId, details: { path, mime, size } });
    });
    return { url };
  },
);
