import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { env, isLive } from "../env";
import { log } from "../log";
import { COOKIE } from "../sessions";
import { hasAccounts, SETUP_CODE_LENGTH } from "./first-owner";
import { canSendLinks } from "./links";

/** What the owner has to set up first */
export type Problem = "secret" | "setup-code" | "tables" | "database";
export type PanelState =
  | { mode: "demo" }
  | {
      mode: "live";
      problem?: Problem;
      needsSetup: boolean;
      hasEmail: boolean;
      isOwnServer: boolean;
      /** This browser was logged in when it asked. Whether it still is, only the API says. */ hasSession: boolean;
    };

/** Asked for every visit of the panel. A build may not know the database yet, so nothing of this can be decided there. */
export async function getPanelState(): Promise<PanelState> {
  await connection();
  if (!isLive()) return { mode: "demo" };
  const state = { mode: "live", needsSetup: false, hasEmail: canSendLinks(), isOwnServer: env.isOwnServer, hasSession: (await cookies()).has(COOKIE) } as const;
  if ((env.secret?.length ?? 0) < 32) return { ...state, problem: "secret" };
  try {
    const needsSetup = !(await hasAccounts());
    return { ...state, needsSetup, problem: needsSetup && (env.setupCode?.length ?? 0) < SETUP_CODE_LENGTH ? "setup-code" : undefined };
  } catch (error) {
    log.error("The panel cannot read the accounts", { error });
    // 42P01: there is no such table
    return { ...state, problem: (error as { code?: string }).code === "42P01" ? "tables" : "database" };
  }
}
