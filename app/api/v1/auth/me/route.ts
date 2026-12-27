import { route } from "@/lib/server/http";

export const GET = route({ name: "auth.me", about: "The account that is logged in", access: "pending" }, async ({ user }) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  hasMfa: user.hasMfa,
  state: user.state,
}));
