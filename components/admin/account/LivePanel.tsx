"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AdminProvider } from "@/components/admin/AdminProvider";
import { canOpen, linkFor, startOf } from "@/components/admin/navigation";
import { LoginSkeleton, Opening } from "@/components/admin/skeletons";
import { Btn } from "@/components/admin/ui";
import { api, ApiFailure } from "@/lib/admin/api";
import type { Role } from "@/lib/admin/types";
import type { PanelState } from "@/lib/server/auth/panel-state";
import { CodeStep } from "./CodeStep";
import { FirstSetup } from "./FirstSetup";
import { TextBtn } from "./fields";
import { LiveLogin } from "./LiveLogin";
import { LoginFrame } from "./LoginFrame";
import { NotReady } from "./NotReady";
import { SecondStepSetup } from "./SecondStepSetup";
import { SessionContext, type EndSession } from "./session";

type Me = { id: string; name: string; email: string; role: Role; hasMfa: boolean; state: "pending" | "active" };

/** The panel with accounts: everything that comes before it, and then the panel */
export function LivePanel({ panel, children }: { panel: Extract<PanelState, { mode: "live" }>; children: ReactNode }) {
  /** Undefined until the server has been asked, null without a login */
  const [me, setMe] = useState<Me | null>();
  /** Stays true after the first account was made, although the page was sent before that */
  const [hasAccounts, setHasAccounts] = useState(!panel.needsSetup);
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  const load = useCallback(async () => {
    try {
      setMe((await api<Me>("auth/me")).data);
      setHasAccounts(true);
      setProblem("");
      setNotice("");
    } catch (error) {
      if (error instanceof ApiFailure && error.status === 401) setMe(null);
      else setProblem(error instanceof ApiFailure ? error.message : "Something went wrong. Please try again.");
    }
  }, []);
  useEffect(() => {
    if (!panel.problem) void load();
  }, [load, panel.problem]);

  const end: EndSession = useCallback(
    async (reason) => {
      let text = reason ? "Your session is over. Please log in again." : "";
      if (!reason)
        try {
          await api("auth/logout", { method: "POST" });
        } catch (error) {
          if (!(error instanceof ApiFailure && error.status === 401))
            text = "The server could not be reached, so this device may still be logged in. Load this page again when you are online, and log out once more.";
        }
      setMe(null);
      setNotice(text);
      // After a session that ran out, people go on where they were
      if (!reason) router.replace("/admin");
    },
    [router],
  );

  // Accountants have no dashboard of the site
  const isLost = me?.state === "active" && pathname === "/admin" && !canOpen(me.role, linkFor(pathname)!.area);
  useEffect(() => {
    if (isLost) router.replace(startOf(me!.role));
  }, [isLost, me, router]);

  if (panel.problem) return <NotReady problem={panel.problem} />;
  if (problem)
    return (
      <LoginFrame title="The panel cannot be opened" text={problem}>
        <Btn tone="main" onClick={() => void load()}>
          Try again
        </Btn>
      </LoginFrame>
    );
  if (me === undefined || isLost) return panel.hasSession || isLost ? <Opening /> : <LoginSkeleton />;
  if (!me) return hasAccounts ? <LiveLogin notice={notice} hasEmail={panel.hasEmail} onDone={load} /> : <FirstSetup onDone={load} />;
  return (
    <SessionContext value={end}>
      {me.state === "pending" ? (
        <CodeStep onDone={load} onBack={() => end()} />
      ) : me.role === "owner" && !me.hasMfa ? (
        <LoginFrame
          title="Protect your account"
          text="An owner may do everything here, so the login needs a second step besides the password. It takes two minutes."
        >
          <SecondStepSetup email={me.email} onDone={() => void load()} />
          <TextBtn onClick={() => end()}>Log out</TextBtn>
        </LoginFrame>
      ) : (
        <AdminProvider key={me.id} account={{ mode: "live", id: me.id, name: me.name, email: me.email, role: me.role }} onLogout={end}>
          {children}
        </AdminProvider>
      )}
    </SessionContext>
  );
}
