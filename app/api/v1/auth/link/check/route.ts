import { z } from "zod";
import { linkToken, readLink } from "@/lib/server/auth/links";
import { route } from "@/lib/server/http";

export const POST = route(
  {
    name: "auth.link.check",
    about: "Whom an invitation or a link for a new password is for. Does not use it up",
    access: "public",
    limits: [{ by: "ip", max: 60, per: 900 }],
    body: z.strictObject({ token: linkToken }),
  },
  async ({ body, db }) => {
    const { name, email, purpose } = await readLink(db, body.token);
    return { name, email, purpose };
  },
);
