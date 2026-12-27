import { createContext } from "react";

/** Ends the session in this tab. `expired`: the server does not know it any more, so the login comes back. */
export type EndSession = (reason?: "expired") => void;
export const SessionContext = createContext<EndSession>(() => undefined);
