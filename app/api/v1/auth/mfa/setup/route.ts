import { newSecret } from "@/lib/server/auth/second-step";
import { route } from "@/lib/server/http";

export const POST = route(
  {
    name: "auth.mfa.setup",
    about: "A new secret for the authenticator app. It counts only after auth/mfa/enable",
    access: "session",
    limits: [{ by: "user", max: 20, per: 3600 }],
  },
  async ({ user }) => newSecret(user),
);
