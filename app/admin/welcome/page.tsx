import { Welcome } from "@/components/admin/account/Welcome";
import { isLive } from "@/lib/server/env";

/** Where the links for invitations and new passwords lead. AdminShell shows it without asking for a login. */
export default function WelcomePage() {
  return <Welcome isLive={isLive()} />;
}
